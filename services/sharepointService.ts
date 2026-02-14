
/**
 * SharePoint Integration Service (Enterprise Grade)
 * Blueprint for bridging Madio ERP state with Microsoft Graph API.
 */

const GRAPH_ENDPOINT = 'https://graph.microsoft.com/v1.0';

export interface SPListMapping {
  inventory: string;
  crm: string;
  operations: string;
  network: string;
  finance: string;
}

export const sharepointService = {
  /**
   * Universal fetch for any SharePoint List
   */
  async getListItems(siteId: string, listName: string, accessToken: string) {
    try {
      const response = await fetch(`${GRAPH_ENDPOINT}/sites/${siteId}/lists/${listName}/items?expand=fields`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (!response.ok) throw new Error(`SP Error: ${response.statusText}`);
      const data = await response.json();
      return data.value.map((item: any) => ({
        id: item.id,
        ...item.fields
      }));
    } catch (error) {
      console.error(`Failed to fetch ${listName}:`, error);
      return [];
    }
  },

  /**
   * Atomic Transaction: Sync local ERP state to SharePoint
   * Use this for Stock Deductions and Quote Reservations
   */
  async syncStockTransaction(siteId: string, listName: string, itemId: string, stockChange: any, accessToken: string) {
    try {
      const response = await fetch(`${GRAPH_ENDPOINT}/sites/${siteId}/lists/${listName}/items/${itemId}/fields`, {
        method: 'PATCH',
        headers: { 
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(stockChange)
      });
      return response.ok;
    } catch (error) {
      console.error("Stock Sync Failure:", error);
      return false;
    }
  },

  /**
   * Helper to convert local Lead object to SP CRM List Schema
   */
  async persistLeadToCRM(siteId: string, listName: string, lead: any, accessToken: string) {
    const spPayload = {
      Title: lead.name,
      Phone: lead.phone,
      LeadStatus: lead.status,
      QuotedItems: JSON.stringify(lead.quotedItems || [])
    };
    
    return fetch(`${GRAPH_ENDPOINT}/sites/${siteId}/lists/${listName}/items`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ fields: spPayload })
    });
  }
};
