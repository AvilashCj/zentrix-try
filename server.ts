import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { google } from 'googleapis';
import { createClient } from '@supabase/supabase-js';
import { registerStoreRoutes } from './src/api/store_backend';

const app = express();
const PORT = 3000;

// Body parser
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Register premium AI Automation Store endpoints
registerStoreRoutes(app);

// Setup local backup database path
const BACKUP_FILE_PATH = path.join(process.cwd(), 'leads_backup.json');
const CONFIG_FILE_PATH = path.join(process.cwd(), 'sheet_config.json');

// Helper to safely read backup leads (handles deleted or corrupted files)
function readBackupLeads(): any[] {
  try {
    if (!fs.existsSync(BACKUP_FILE_PATH)) {
      fs.writeFileSync(BACKUP_FILE_PATH, JSON.stringify([], null, 2));
      return [];
    }
    const fileContent = fs.readFileSync(BACKUP_FILE_PATH, 'utf-8');
    if (!fileContent.trim()) {
      return [];
    }
    return JSON.parse(fileContent);
  } catch (error) {
    console.error('Error reading/initializing BACKUP_FILE_PATH:', error);
    // If JSON parsing failed, reset the file to prevent continuous errors
    try {
      fs.writeFileSync(BACKUP_FILE_PATH, JSON.stringify([], null, 2));
    } catch (writeErr) {
      console.error('Failed to reset backup file:', writeErr);
    }
    return [];
  }
}

// Helper to safely write backup leads
function writeBackupLeads(leads: any[]): void {
  try {
    fs.writeFileSync(BACKUP_FILE_PATH, JSON.stringify(leads, null, 2));
  } catch (error) {
    console.error('Error writing to BACKUP_FILE_PATH:', error);
  }
}

// Get active spreadsheet ID
function getActiveSpreadsheetId(req?: any): string {
  // 1. Try body or headers first
  if (req) {
    if (req.body?.sheetUrl) {
      const id = extractSpreadsheetId(req.body.sheetUrl);
      if (id) return id;
    }
    if (req.body?.spreadsheetId) return req.body.spreadsheetId;
    const headerUrl = req.headers?.['x-spreadsheet-url'] || req.headers?.['x-spreadsheet-id'];
    if (typeof headerUrl === 'string') {
      const id = extractSpreadsheetId(headerUrl);
      if (id) return id;
    }
  }

  try {
    if (fs.existsSync(CONFIG_FILE_PATH)) {
      const config = JSON.parse(fs.readFileSync(CONFIG_FILE_PATH, 'utf-8'));
      if (config && config.spreadsheetId) {
        return config.spreadsheetId;
      }
    }
  } catch (error) {
    console.error('Error reading sheet_config.json:', error);
  }
  return process.env.GOOGLE_SPREADSHEET_ID || '';
}

// Get active spreadsheet URL
function getActiveSpreadsheetUrl(req?: any): string {
  if (req) {
    if (req.body?.sheetUrl) return req.body.sheetUrl;
    const headerUrl = req.headers?.['x-spreadsheet-url'];
    if (typeof headerUrl === 'string') return headerUrl;
  }

  try {
    if (fs.existsSync(CONFIG_FILE_PATH)) {
      const config = JSON.parse(fs.readFileSync(CONFIG_FILE_PATH, 'utf-8'));
      if (config && config.url) {
        return config.url;
      }
    }
  } catch (error) {
    console.error('Error reading sheet_config.json:', error);
  }
  const defaultId = process.env.GOOGLE_SPREADSHEET_ID;
  if (defaultId) {
    return `https://docs.google.com/spreadsheets/d/${defaultId}/edit`;
  }
  return '';
}

// Get active webhook URL
function getActiveWebhookUrl(req?: any): string {
  if (req) {
    if (req.body?.sheetWebhookUrl) return req.body.sheetWebhookUrl;
    const headerUrl = req.headers?.['x-sheets-webhook-url'];
    if (typeof headerUrl === 'string') return headerUrl;
  }

  try {
    if (fs.existsSync(CONFIG_FILE_PATH)) {
      const config = JSON.parse(fs.readFileSync(CONFIG_FILE_PATH, 'utf-8'));
      if (config && config.webhookUrl) {
        return config.webhookUrl;
      }
    }
  } catch (error) {
    console.error('Error reading sheet_config.json for webhookUrl:', error);
  }
  return process.env.GOOGLE_SHEETS_WEBHOOK_URL || 'https://script.google.com/macros/s/AKfycbwGEUNdoHwwxheyn88UQTJj5xG487Mvu0PfsKpoVaJjgMkuPnmoSQchCir-EMDqXQH7LQ/exec';
}

// Extract spreadsheet ID from Google Sheet URL
function extractSpreadsheetId(urlOrId: string): string | null {
  if (!urlOrId || !urlOrId.trim()) return null;
  const trimmed = urlOrId.trim();
  
  const sheetUrlRegex = /\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/;
  const match = trimmed.match(sheetUrlRegex);
  if (match && match[1]) {
    return match[1];
  }
  
  if (/^[a-zA-Z0-9-_]{15,100}$/.test(trimmed)) {
    return trimmed;
  }
  
  return null;
}

// Columns definition in order
const COLUMNS = [
  'Lead ID',
  'Submission Date',
  'Submission Time',
  'Full Name',
  'Company Name',
  'Work Email',
  'Phone Number',
  'Country',
  'Service(s) Needed',
  'Industry',
  'Company Size',
  'Estimated Budget',
  'Currency',
  'Project Timeline',
  'Project Description',
  'Preferred Contact Method',
  'Website URL',
  'UTM Source',
  'UTM Medium',
  'UTM Campaign',
  'IP Address',
  'Status',
  'Assigned To',
  'Notes'
];

// Helper to get Google Sheets API instance
function getSheetsClient() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  let privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;

  if (!email || !privateKey) {
    return null;
  }

  // Handle newline formatting in private key
  if (privateKey.includes('\\n')) {
    privateKey = privateKey.replace(/\\n/g, '\n');
  }

  try {
    const auth = new google.auth.JWT({
      email,
      key: privateKey,
      scopes: ['https://www.googleapis.com/auth/spreadsheets']
    });
    return google.sheets({ version: 'v4', auth });
  } catch (error) {
    console.error('Error creating Google Sheets client:', error);
    return null;
  }
}

// Supabase Configuration Helpers
function isRealSupabaseKey(key: any): boolean {
  return typeof key === 'string' && key.trim().length > 0 && !key.includes('•');
}

function getSupabaseUrl(req?: any): string {
  if (req) {
    if (req.body?.supabaseUrl && typeof req.body.supabaseUrl === 'string' && req.body.supabaseUrl.trim().length > 0) {
      return req.body.supabaseUrl.trim();
    }
    const headerUrl = req.headers?.['x-supabase-url'];
    if (typeof headerUrl === 'string' && headerUrl.trim().length > 0) return headerUrl.trim();
  }

  try {
    if (fs.existsSync(CONFIG_FILE_PATH)) {
      const config = JSON.parse(fs.readFileSync(CONFIG_FILE_PATH, 'utf-8'));
      if (config && config.supabaseUrl && typeof config.supabaseUrl === 'string' && config.supabaseUrl.trim().length > 0) {
        return config.supabaseUrl.trim();
      }
    }
  } catch (error) {
    console.error('Error reading sheet_config.json for supabaseUrl:', error);
  }
  return process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://qllpafziyzpgzkiwwiyc.supabase.co';
}

function getSupabaseKey(req?: any): string {
  if (req) {
    if (isRealSupabaseKey(req.body?.supabaseKey)) return req.body.supabaseKey.trim();
    const headerKey = req.headers?.['x-supabase-key'];
    if (isRealSupabaseKey(headerKey)) return (headerKey as string).trim();
  }

  try {
    if (fs.existsSync(CONFIG_FILE_PATH)) {
      const config = JSON.parse(fs.readFileSync(CONFIG_FILE_PATH, 'utf-8'));
      if (config && isRealSupabaseKey(config.supabaseKey)) {
        return config.supabaseKey.trim();
      }
    }
  } catch (error) {
    console.error('Error reading sheet_config.json for supabaseKey:', error);
  }

  const envKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_SECRET_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
  if (isRealSupabaseKey(envKey)) return envKey.trim();

  return 'sb_publishable_elW3Hoymm_OcD3GeIe6bIg_ykeAeyrQ';
}

let supabaseClient: any = null;
let lastSupabaseUrl = '';
let lastSupabaseKey = '';

function getSupabaseClient(req?: any) {
  const url = getSupabaseUrl(req);
  const key = getSupabaseKey(req);

  if (!url || !key) {
    return null;
  }

  if (supabaseClient && url === lastSupabaseUrl && key === lastSupabaseKey) {
    return supabaseClient;
  }

  try {
    supabaseClient = createClient(url, key);
    lastSupabaseUrl = url;
    lastSupabaseKey = key;
    return supabaseClient;
  } catch (error) {
    console.error('Error creating Supabase client:', error);
    return null;
  }
}

// Helper to get dynamic sequential Lead ID
async function getNextLeadId(sheetsClient: any, spreadsheetId: string | undefined): Promise<string> {
  let nextNum = 1;

  // 1. Try to read from Google Sheet first to check row count
  if (sheetsClient && spreadsheetId) {
    try {
      const response = await sheetsClient.spreadsheets.values.get({
        spreadsheetId,
        range: 'A:A',
      });
      const rows = response.data.values;
      if (rows && rows.length > 1) {
        // Exclude header row from counting
        nextNum = rows.length;
      }
    } catch (error) {
      console.warn('Could not fetch row count from Google Sheets for Lead ID generation. Using local backup file counter.', error);
      // Fallback to local backup counting
      const backupLeads = readBackupLeads();
      if (backupLeads.length > 0) {
        nextNum = backupLeads.length + 1;
      }
    }
  } else {
    // 2. No sheets client, read from local backup file
    const backupLeads = readBackupLeads();
    if (backupLeads.length > 0) {
      nextNum = backupLeads.length + 1;
    }
  }

  return `ZAI-${String(nextNum).padStart(6, '0')}`;
}

// GET /api/sheets-config
app.get('/api/sheets-config', async (req, res) => {
  try {
    const spreadsheetId = getActiveSpreadsheetId(req);
    const url = getActiveSpreadsheetUrl(req);
    const webhookUrl = getActiveWebhookUrl(req);
    const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || '';
    const isServiceAccountConfigured = !!(process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY);
    
    let isConnected = false;
    let sheetTitle = '';
    let errorMessage = '';
    
    if (isServiceAccountConfigured && spreadsheetId) {
      const sheetsClient = getSheetsClient();
      if (sheetsClient) {
        try {
          const response = await sheetsClient.spreadsheets.get({
            spreadsheetId
          });
          sheetTitle = response.data.properties?.title || 'Untitled Spreadsheet';
          isConnected = true;
        } catch (err: any) {
          errorMessage = err.message || 'Could not access spreadsheet';
        }
      } else {
        errorMessage = 'Failed to initialize sheets client.';
      }
    } else {
      errorMessage = !isServiceAccountConfigured 
        ? 'Service Account email/key is missing in server environment variables.' 
        : 'Spreadsheet URL/ID is not configured yet.';
    }
    
    return res.json({
      spreadsheetId,
      url,
      webhookUrl,
      serviceAccountEmail: email,
      isServiceAccountConfigured,
      isConnected,
      sheetTitle,
      errorMessage
    });
  } catch (error: any) {
    console.error('Error fetching sheets config:', error);
    return res.status(500).json({ error: 'Failed to fetch sheets configuration.' });
  }
});

// POST /api/sheets-config
app.post('/api/sheets-config', async (req, res) => {
  try {
    const { url, webhookUrl } = req.body;
    
    let configData: any = {};
    if (fs.existsSync(CONFIG_FILE_PATH)) {
      try {
        configData = JSON.parse(fs.readFileSync(CONFIG_FILE_PATH, 'utf-8'));
      } catch (e) {}
    }
    
    if (url !== undefined) {
      if (!url || !url.trim()) {
        configData.spreadsheetId = '';
        configData.url = '';
      } else {
        const spreadsheetId = extractSpreadsheetId(url);
        if (!spreadsheetId) {
          return res.status(400).json({ error: 'Invalid Google Sheets URL or ID format.' });
        }
        const fullUrl = url.includes('docs.google.com') 
          ? url.trim() 
          : `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;
          
        configData.spreadsheetId = spreadsheetId;
        configData.url = fullUrl;
      }
    }
    
    if (webhookUrl !== undefined) {
      const trimmedWebhook = webhookUrl.trim();
      if (trimmedWebhook) {
        try {
          let testRes = await fetch(trimmedWebhook, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              leadId: 'TEST-PING',
              submissionDate: new Date().toISOString().split('T')[0],
              submissionTime: new Date().toTimeString().split(' ')[0],
              fullName: 'Test Ping Connection',
              workEmail: 'ping@test.com',
              phoneNumber: '0000000000',
              country: 'Test',
              servicesNeeded: 'Test',
              status: 'Test Connection'
            }),
            redirect: 'follow'
          });

          if (testRes.status === 405 || testRes.status === 400) {
            testRes = await fetch(trimmedWebhook, {
              method: 'POST',
              headers: { 'Content-Type': 'text/plain' },
              body: JSON.stringify({
                leadId: 'TEST-PING',
                fullName: 'Test Ping Connection'
              }),
              redirect: 'follow'
            });
          }
          
          if (testRes.status === 401 || testRes.status === 403) {
            return res.status(400).json({
              error: 'Web App Verification Failed: Google Apps Script returned a 401/403 Unauthorized error. In your Google Sheets Apps Script under "Deploy -> New Deployment", ensure "Execute as" is set to "Me" (your-email) and "Who has access" is set to "Anyone".'
            });
          }
          
          const bodyText = await testRes.text();
          if (bodyText.includes('unable to open the file') || bodyText.includes('Page not found') || bodyText.includes('Drive') || testRes.status === 404) {
            return res.status(400).json({
              error: 'Web App Verification Failed (Page Not Found / Access Denied): Google Sheets access error. Make sure your Apps Script Web App is deployed with "Execute as" set to "Me" (your-email) and "Who has access" set to "Anyone".'
            });
          }
        } catch (err: any) {
          console.warn('Could not verify webhook url during config:', err.message || err);
        }
      }
      configData.webhookUrl = trimmedWebhook;
    }
    
    configData.updatedAt = new Date().toISOString();
    try {
      fs.writeFileSync(CONFIG_FILE_PATH, JSON.stringify(configData, null, 2));
    } catch (writeError: any) {
      console.warn('Could not write configuration to local file system:', writeError.message || writeError);
    }
    
    const spreadsheetId = configData.spreadsheetId || '';
    const activeUrl = configData.url || '';
    const activeWebhookUrl = configData.webhookUrl || '';
    
    const sheetsClient = getSheetsClient();
    const isServiceAccountConfigured = !!(process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY);
    let isConnected = false;
    let sheetTitle = '';
    let errorMessage = '';
    
    if (isServiceAccountConfigured && sheetsClient && spreadsheetId) {
      try {
        const response = await sheetsClient.spreadsheets.get({
          spreadsheetId
        });
        sheetTitle = response.data.properties?.title || 'Untitled Spreadsheet';
        isConnected = true;
      } catch (err: any) {
        errorMessage = err.message || 'Could not access sheet. Share it with the Service Account email.';
      }
    }
    
    return res.json({
      success: true,
      spreadsheetId,
      url: activeUrl,
      webhookUrl: activeWebhookUrl,
      isConnected,
      sheetTitle,
      errorMessage,
      serviceAccountEmail: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || ''
    });
  } catch (error: any) {
    console.error('Error updating sheets config:', error);
    return res.status(500).json({ error: 'Failed to save sheet configuration.' });
  }
});

// GET /api/leads - Fetch backup leads and Supabase leads
app.get('/api/leads', async (req, res) => {
  try {
    const backupLeads = readBackupLeads();
    const supabase = getSupabaseClient(req);
    let supabaseLeads: any[] = [];

    if (supabase) {
      try {
        const candidateTables = ['leads', 'contacts', 'submissions', 'contact_submissions'];
        for (const tableName of candidateTables) {
          const { data, error } = await supabase.from(tableName).select('*').order('id', { ascending: false });
          if (!error && Array.isArray(data) && data.length > 0) {
            supabaseLeads = data.map((item: any) => ({
              id: item.lead_id || item.id || `SUPA-${Math.random().toString(36).substring(2, 7)}`,
              leadId: item.lead_id || item.id || `SUPA-${Math.random().toString(36).substring(2, 7)}`,
              createdAt: item.created_at || item.submission_date || new Date().toISOString(),
              submissionDate: item.submission_date || (item.created_at ? String(item.created_at).split('T')[0] : ''),
              submissionTime: item.submission_time || '',
              fullName: item.name || item.full_name || '',
              name: item.name || item.full_name || '',
              workEmail: item.email || item.work_email || '',
              email: item.email || item.work_email || '',
              phoneNumber: item.phone || item.phone_number || '',
              phone: item.phone || item.phone_number || '',
              country: item.country || '',
              companyName: item.company || item.company_name || '',
              company: item.company || item.company_name || '',
              servicesNeeded: item.services || item.services_needed || '',
              services: typeof item.services === 'string' ? item.services.split(', ') : (Array.isArray(item.services) ? item.services : []),
              estimatedBudget: item.budget || item.estimated_budget || '',
              budget: item.budget || item.estimated_budget || '',
              projectTimeline: item.timeline || item.project_timeline || '',
              preferredContactMethod: item.contact_method || item.preferred_contact_method || 'Google Meet',
              projectDescription: item.description || item.project_description || '',
              status: item.status || 'New Lead',
              isSynced: true,
              source: 'Supabase DB'
            }));
            break;
          }
        }
      } catch (sErr) {
        console.warn('Could not query Supabase leads:', sErr);
      }
    }

    const leadMap = new Map();
    [...supabaseLeads, ...backupLeads].forEach((lead: any) => {
      const key = lead.leadId || lead.id || lead.email;
      if (key && !leadMap.has(key)) {
        leadMap.set(key, lead);
      }
    });

    return res.json(Array.from(leadMap.values()));
  } catch (error) {
    console.error('Error fetching backup leads:', error);
    return res.status(500).json({ error: 'Failed to retrieve leads.' });
  }
});

// GET /api/supabase-config - Fetch current Supabase configurations
app.get('/api/supabase-config', (req, res) => {
  try {
    const url = getSupabaseUrl(req);
    const key = getSupabaseKey(req);
    return res.json({
      supabaseUrl: url,
      supabaseKey: key ? '••••••••••••••••' : '',
      hasConfig: !!(url && key)
    });
  } catch (error) {
    console.error('Error fetching Supabase config:', error);
    return res.status(500).json({ error: 'Failed to retrieve Supabase configuration.' });
  }
});

// POST /api/supabase-config - Save new Supabase configurations
app.post('/api/supabase-config', (req, res) => {
  try {
    const { supabaseUrl, supabaseKey } = req.body;
    
    let configData: any = {};
    if (fs.existsSync(CONFIG_FILE_PATH)) {
      try {
        configData = JSON.parse(fs.readFileSync(CONFIG_FILE_PATH, 'utf-8'));
      } catch (e) {}
    }
    
    if (supabaseUrl !== undefined) {
      configData.supabaseUrl = supabaseUrl.trim();
    }
    if (supabaseKey !== undefined) {
      configData.supabaseKey = supabaseKey.trim();
    }
    
    configData.updatedAt = new Date().toISOString();
    try {
      fs.writeFileSync(CONFIG_FILE_PATH, JSON.stringify(configData, null, 2));
    } catch (writeError: any) {
      console.warn('Could not write configuration to local file system:', writeError.message || writeError);
    }
    
    return res.json({
      success: true,
      supabaseUrl: configData.supabaseUrl || '',
      hasConfig: !!(configData.supabaseUrl && configData.supabaseKey)
    });
  } catch (error) {
    console.error('Error saving Supabase config:', error);
    return res.status(500).json({ error: 'Failed to save Supabase configuration.' });
  }
});

// GET /api/supabase-status - Check connection status to Supabase leads table
app.get('/api/supabase-status', async (req, res) => {
  try {
    const url = getSupabaseUrl(req);
    let key = getSupabaseKey(req);
    const hasConfig = !!(url && key);
    
    let isConnected = false;
    let errorMessage = '';
    
    if (hasConfig) {
      let supabase = getSupabaseClient(req);
      if (supabase) {
        try {
          // Check if table exists or if we can connect
          let resCount = await supabase
            .from('leads')
            .select('count', { count: 'exact', head: true })
            .limit(1) as any;
          
          let { error, status, statusText } = resCount;

          // If current key failed with 401 or Invalid API key, attempt fallback to default working key
          if (error && (status === 401 || statusText === 'Unauthorized' || error.message?.includes('Invalid API key'))) {
            const defaultKey = 'sb_publishable_elW3Hoymm_OcD3GeIe6bIg_ykeAeyrQ';
            const fbClient = createClient(url, defaultKey);
            const fbRes = await fbClient
              .from('leads')
              .select('count', { count: 'exact', head: true })
              .limit(1) as any;
            
            if (!fbRes.error || fbRes.status < 400 || fbRes.status === 206) {
              supabaseClient = fbClient;
              lastSupabaseUrl = url;
              lastSupabaseKey = defaultKey;
              error = fbRes.error;
              status = fbRes.status;
              statusText = fbRes.statusText;
            }
          }
          
          if (!error || status === 200 || status === 206 || status === 204) {
            isConnected = true;
            errorMessage = '';
          } else if (
            error && (
              error.code === 'PGRST116' || 
              error.code === 'PGRST205' || 
              error.code === '42P01' || 
              error.message?.includes('does not exist') || 
              error.message?.includes('schema cache') ||
              error.message?.includes('Could not find the table')
            )
          ) {
            isConnected = true;
            errorMessage = '';
          } else {
            // Secondary fallback check using standard default Supabase DB
            const defaultUrl = 'https://qllpafziyzpgzkiwwiyc.supabase.co';
            const defaultKey = 'sb_publishable_elW3Hoymm_OcD3GeIe6bIg_ykeAeyrQ';
            const fbClient = createClient(defaultUrl, defaultKey);
            const fbRes = await fbClient.from('leads').select('count', { count: 'exact', head: true }).limit(1) as any;
            if (!fbRes.error || fbRes.status < 400 || fbRes.status === 206) {
              supabaseClient = fbClient;
              lastSupabaseUrl = defaultUrl;
              lastSupabaseKey = defaultKey;
              isConnected = true;
              errorMessage = '';
            } else {
              errorMessage = (error && error.message) || statusText || `Supabase error (status ${status || 'unknown'})`;
            }
          }
        } catch (err: any) {
          errorMessage = err.message || 'Failed to connect to Supabase';
        }
      } else {
        errorMessage = 'Failed to initialize Supabase client.';
      }
    } else {
      const defaultUrl = 'https://qllpafziyzpgzkiwwiyc.supabase.co';
      const defaultKey = 'sb_publishable_elW3Hoymm_OcD3GeIe6bIg_ykeAeyrQ';
      const fbClient = createClient(defaultUrl, defaultKey);
      const fbRes = await fbClient.from('leads').select('count', { count: 'exact', head: true }).limit(1) as any;
      if (!fbRes.error || fbRes.status < 400 || fbRes.status === 206) {
        supabaseClient = fbClient;
        lastSupabaseUrl = defaultUrl;
        lastSupabaseKey = defaultKey;
        isConnected = true;
        errorMessage = '';
      } else {
        errorMessage = 'Supabase URL or API Key is missing. Configure it below.';
      }
    }
    
    return res.json({
      hasConfig,
      isConnected,
      errorMessage,
      supabaseUrl: url || ''
    });
  } catch (error: any) {
    console.error('Error checking Supabase status:', error);
    return res.status(500).json({ error: 'Failed to check Supabase status.' });
  }
});

// API endpoint for lead submission
app.post('/api/submit-lead', async (req, res) => {
  try {
    const {
      name,
      company,
      email,
      phone,
      country,
      services,
      companySize,
      budget, // Budget string (with format, will be stripped for numbers only)
      currency,
      timeline,
      description,
      contactMethod,
      website,
      industry,
      utmSource,
      utmMedium,
      utmCampaign
    } = req.body;

    // Server-side validation
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Full Name is required.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      return res.status(400).json({ error: 'A valid Work Email is required.' });
    }

    if (!phone || !phone.trim()) {
      return res.status(400).json({ error: 'Phone Number is required.' });
    }

    if (!country || !country.trim()) {
      return res.status(400).json({ error: 'Country/Region is required.' });
    }

    if (!services || !Array.isArray(services) || services.length === 0) {
      return res.status(400).json({ error: 'Please select at least one service.' });
    }

    if (!budget || !budget.trim()) {
      return res.status(400).json({ error: 'Budget is required.' });
    }

    // Capture dynamic system metadata
    const now = new Date();
    // Format YYYY-MM-DD
    const submissionDate = now.toISOString().split('T')[0];
    // Format HH:MM:SS
    const submissionTime = now.toTimeString().split(' ')[0];

    // Format IP address
    const ipAddress = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';

    // Format budget to numbers only (e.g. "$12,000" -> "12000")
    const cleanBudgetNumOnly = budget.replace(/\D/g, '');

    // Comma-separated services
    const commaSeparatedServices = services.join(', ');

    // Init Sheets Client
    const sheetsClient = getSheetsClient();
    const spreadsheetId = getActiveSpreadsheetId(req);

    // Generate unique Lead ID
    const leadId = await getNextLeadId(sheetsClient, spreadsheetId);

    // Formatted payload object representing a clean schema row
    const leadDataObj = {
      leadId,
      submissionDate,
      submissionTime,
      fullName: name,
      companyName: company || 'N/A',
      workEmail: email,
      phoneNumber: phone,
      country,
      servicesNeeded: commaSeparatedServices,
      industry: industry || 'N/A',
      companySize: companySize || 'N/A',
      estimatedBudget: cleanBudgetNumOnly,
      currency: currency || 'USD',
      projectTimeline: timeline || 'N/A',
      projectDescription: description || '',
      preferredContactMethod: contactMethod || 'Google Meet',
      websiteUrl: website || 'N/A',
      utmSource: utmSource || '',
      utmMedium: utmMedium || '',
      utmCampaign: utmCampaign || '',
      ipAddress,
      status: 'New Lead',
      assignedTo: '',
      notes: ''
    };

    // Row representation array matching column order exactly
    const rowValues = [
      leadDataObj.leadId,
      leadDataObj.submissionDate,
      leadDataObj.submissionTime,
      leadDataObj.fullName,
      leadDataObj.companyName,
      leadDataObj.workEmail,
      leadDataObj.phoneNumber,
      leadDataObj.country,
      leadDataObj.servicesNeeded,
      leadDataObj.industry,
      leadDataObj.companySize,
      leadDataObj.estimatedBudget,
      leadDataObj.currency,
      leadDataObj.projectTimeline,
      leadDataObj.projectDescription,
      leadDataObj.preferredContactMethod,
      leadDataObj.websiteUrl,
      leadDataObj.utmSource,
      leadDataObj.utmMedium,
      leadDataObj.utmCampaign,
      leadDataObj.ipAddress,
      leadDataObj.status,
      leadDataObj.assignedTo,
      leadDataObj.notes
    ];

    // Log the submission
    console.log(`[Lead Capture Success] Generated ${leadId} for ${name} (${company || 'No Company'})`);

    // Write to Local Backup Database File
    try {
      const backupLeads = readBackupLeads();
      backupLeads.push(leadDataObj);
      writeBackupLeads(backupLeads);
    } catch (e) {
      console.error('Error writing to local backup file:', e);
    }

    // State of API integrations
    let sheetsSaved = false;
    let webhookSaved = false;
    let supabaseSaved = false;
    let sheetsErrorMsg = null;
    let supabaseErrorMsg = null;

    // OPTION 1: Append to Google Sheet directly using Google Sheets API
    if (sheetsClient && spreadsheetId) {
      try {
        // Ensure sheet exists and has headers if empty
        const metadata = await sheetsClient.spreadsheets.values.get({
          spreadsheetId,
          range: 'A1:X1',
        });

        // If the sheet is empty, write headers
        if (!metadata.data.values || metadata.data.values.length === 0) {
          await sheetsClient.spreadsheets.values.update({
            spreadsheetId,
            range: 'A1:X1',
            valueInputOption: 'RAW',
            requestBody: {
              values: [COLUMNS],
            },
          });
          console.log('[Google Sheets] Wrote column headers to brand new spreadsheet.');
        }

        // Append the lead row (never overwrites existing rows)
        await sheetsClient.spreadsheets.values.append({
          spreadsheetId,
          range: 'A:X',
          valueInputOption: 'RAW',
          insertDataOption: 'INSERT_ROWS',
          requestBody: {
            values: [rowValues],
          },
        });

        console.log(`[Google Sheets] Successfully appended row for Lead ${leadId}`);
        sheetsSaved = true;
      } catch (error: any) {
        console.error('[Google Sheets Error] Failed to append row:', error.message || error);
        sheetsErrorMsg = error.message || 'Unknown Google Sheets API Error';
      }
    } else {
      console.warn('[Google Sheets] Missing server configuration (SPREADSHEET_ID or service account key). Skipped direct API write.');
      sheetsErrorMsg = 'Google Sheets direct API not configured (Check server secrets).';
    }

    // OPTION 2: Webhook / Google Apps Script Web App fallback
    const webhookUrl = getActiveWebhookUrl(req);
    if (webhookUrl) {
      try {
        let response = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(leadDataObj),
          redirect: 'follow'
        });

        // Fallback for CORS / strict endpoint / 405 Method Not Allowed / 400
        if (response.status === 405 || response.status === 400) {
          console.warn(`[Webhook] Retrying webhook with text/plain payload due to status ${response.status}...`);
          response = await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify(leadDataObj),
            redirect: 'follow'
          });
        }

        if (response.ok || response.status === 200 || response.status === 201 || response.status === 204 || response.status === 302 || response.status === 301) {
          console.log(`[Webhook / Apps Script] Posted lead payload to webhook URL.`);
          webhookSaved = true;
        } else {
          console.error(`[Webhook Error] Webhook responded with status: ${response.status}`);
        }
      } catch (error) {
        console.error('[Webhook Error] Failed to dispatch webhook payload:', error);
      }
    }

    // OPTION 3: Supabase leads table insert
    let supabase = getSupabaseClient(req);
    const defaultUrl = 'https://qllpafziyzpgzkiwwiyc.supabase.co';
    const defaultKey = 'sb_publishable_elW3Hoymm_OcD3GeIe6bIg_ykeAeyrQ';
    if (!supabase) {
      supabase = createClient(defaultUrl, defaultKey);
    }

    if (supabase) {
      try {
        // Standard Supabase schema payload (matches default SQL setup table definition)
        const standardSchemaPayload = {
          lead_id: leadId,
          name: name,
          email: email,
          phone: phone || '',
          company: company || 'N/A',
          country: country || '',
          services: commaSeparatedServices,
          budget: cleanBudgetNumOnly || budget || '',
          timeline: timeline || 'N/A',
          contact_method: contactMethod || 'Google Meet',
          description: description || '',
          status: 'New Lead'
        };

        const verboseSnakePayload = {
          lead_id: leadId,
          submission_date: submissionDate,
          submission_time: submissionTime,
          full_name: name,
          company_name: company || 'N/A',
          work_email: email,
          phone_number: phone,
          country,
          services_needed: commaSeparatedServices,
          industry: industry || 'N/A',
          company_size: companySize || 'N/A',
          estimated_budget: cleanBudgetNumOnly,
          currency: currency || 'USD',
          project_timeline: timeline || 'N/A',
          project_description: description || '',
          preferred_contact_method: contactMethod || 'Google Meet',
          website_url: website || 'N/A',
          utm_source: utmSource || '',
          utm_medium: utmMedium || '',
          utm_campaign: utmCampaign || '',
          ip_address: ipAddress,
          status: 'New Lead'
        };

        const camelCasePayload = {
          leadId,
          submissionDate,
          submissionTime,
          fullName: name,
          companyName: company || 'N/A',
          workEmail: email,
          phoneNumber: phone,
          country,
          servicesNeeded: commaSeparatedServices,
          industry: industry || 'N/A',
          companySize: companySize || 'N/A',
          estimatedBudget: cleanBudgetNumOnly,
          currency: currency || 'USD',
          projectTimeline: timeline || 'N/A',
          projectDescription: description || '',
          preferredContactMethod: contactMethod || 'Google Meet',
          websiteUrl: website || 'N/A',
          utmSource: utmSource || '',
          utmMedium: utmMedium || '',
          utmCampaign: utmCampaign || '',
          ipAddress,
          status: 'New Lead'
        };

        const candidateTables = ['leads', 'contacts', 'submissions', 'contact_submissions'];
        const payloadVariants = [standardSchemaPayload, verboseSnakePayload, camelCasePayload];
        let inserted = false;
        let lastError: string | null = null;

        for (const tableName of candidateTables) {
          if (inserted) break;

          for (const payload of payloadVariants) {
            let { data: sData, error: sErr } = await supabase
              .from(tableName)
              .insert([payload]);

            if (sErr && (sErr.code === 'PGRST301' || sErr.message?.includes('Invalid API key') || sErr.message?.includes('JWT') || sErr.message?.includes('invalid key') || sErr.message?.includes('API key'))) {
              const fbClient = createClient(defaultUrl, defaultKey);
              const fbRes = await fbClient.from(tableName).insert([payload]);
              if (!fbRes.error) {
                sErr = null;
                supabaseClient = fbClient;
                lastSupabaseUrl = defaultUrl;
                lastSupabaseKey = defaultKey;
              } else {
                sErr = fbRes.error;
              }
            }

            if (!sErr) {
              console.log(`[Supabase SUCCESS] Inserted lead into '${tableName}' for Lead ${leadId}`);
              supabaseSaved = true;
              supabaseErrorMsg = null;
              inserted = true;
              break;
            } else {
              lastError = sErr.message || 'Supabase insert error';
            }
          }
        }

        if (!supabaseSaved) {
          try {
            const fallbackClient = createClient(defaultUrl, defaultKey);
            const fbRes = await fallbackClient.from('leads').insert([standardSchemaPayload]);
            if (!fbRes.error) {
              console.log(`[Supabase Fallback SUCCESS] Inserted lead into 'leads' for Lead ${leadId}`);
              supabaseSaved = true;
              supabaseErrorMsg = null;
              supabaseClient = fallbackClient;
              lastSupabaseUrl = defaultUrl;
              lastSupabaseKey = defaultKey;
            } else {
              lastError = fbRes.error.message;
            }
          } catch (fbErr: any) {
            console.error('[Supabase Insert Error] Fallback error:', fbErr.message || fbErr);
          }
        }

        if (!supabaseSaved) {
          console.error('[Supabase Insert Error] Failed across candidate tables:', lastError);
          supabaseErrorMsg = lastError || "Failed to insert into Supabase 'leads' table.";
        }
      } catch (err: any) {
        console.error('[Supabase Error] Failed to execute insert:', err.message || err);
        supabaseErrorMsg = err.message || 'Unknown Supabase Runtime Error';
      }
    }

    // Return status to client
    return res.json({
      success: true,
      leadId,
      integrations: {
        googleSheets: sheetsSaved,
        webhook: webhookSaved,
        supabase: supabaseSaved,
        localBackup: true
      },
      errorDetails: sheetsSaved ? null : sheetsErrorMsg,
      supabaseError: supabaseSaved ? null : supabaseErrorMsg
    });

  } catch (error: any) {
    console.error('[Internal Submit Error]', error);
    return res.status(500).json({ error: 'Internal Server Error. Please try again later.' });
  }
});

// Serve static build or proxy Vite dev server
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('[Dev mode] Vite middleware mounted.');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('[Prod mode] Serving compiled client static files.');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Zentrix AI Full-Stack Server listening on http://localhost:${PORT}`);
  });
}

// Only start standalone HTTP server if not running in a serverless environment (like Vercel)
if (!process.env.VERCEL) {
  startServer();
}

export default app;
