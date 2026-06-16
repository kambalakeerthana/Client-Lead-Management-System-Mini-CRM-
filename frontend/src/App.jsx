// frontend/src/App.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [leads, setLeads] = useState([]);
  const [formData, setFormData] = useState({ name: '', email: '', source: '' });

  // 1. Connect to server to download the leads list
  const fetchLeads = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/leads');
      setLeads(res.data);
    } catch (error) {
      console.error("Error fetching leads:", error);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  // 2. Submit the form data to save it in the database
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/leads', formData);
      setFormData({ name: '', email: '', source: '' }); // Reset input text fields
      fetchLeads(); // Refresh the table list immediately
    } catch (error) {
      console.error("Error saving lead:", error);
    }
  };

  // 3. Update status dropdown data directly on the database server
  const handleStatusChange = async (id, newStatus) => {
    try {
      await axios.put(`http://localhost:5000/api/leads/${id}`, { status: newStatus });
      fetchLeads(); // Sync the table screen to match database changes
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  // NEW FUNCTION: Sends a request to permanently delete a lead
  const handleDeleteLead = async (id) => {
    if (window.confirm("Are you sure you want to delete this customer lead?")) {
      try {
        await axios.delete(`http://localhost:5000/api/leads/${id}`);
        fetchLeads(); // Refresh table view immediately
      } catch (error) {
        console.error("Error deleting lead:", error);
      }
    }
  };

  return (
    <div style={{ padding: '30px', fontFamily: 'Arial, sans-serif', maxWidth: '900px', margin: '0 auto' }}>
      <h2 style={{ borderBottom: '2px solid #333', paddingBottom: '10px' }}>📋 Client Lead Management System (Mini-CRM)</h2>
      
      {/* Interactive Customer Form Container */}
      <div style={{ background: '#f8f9fa', padding: '25px', borderRadius: '8px', border: '1px solid #ddd', marginBottom: '30px', marginTop: '20px' }}>
        <h3 style={{ marginTop: '0' }}>Add New Customer Lead</h3>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Full Name:</label>
            <input type="text" placeholder="John Doe" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required style={{ padding: '8px', width: '97%', borderRadius: '4px', border: '1px solid #ccc' }} />
          </div>
          
          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Email Address:</label>
            <input type="email" placeholder="john@example.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required style={{ padding: '8px', width: '97%', borderRadius: '4px', border: '1px solid #ccc' }} />
          </div>
          
          <div style={{ marginBottom: '18px' }}>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Source Channel:</label>
            <input type="text" placeholder="e.g. Website Contact Form, Google Ads" value={formData.source} onChange={e => setFormData({...formData, source: e.target.value})} required style={{ padding: '8px', width: '97%', borderRadius: '4px', border: '1px solid #ccc' }} />
          </div>
          
          <button type="submit" style={{ padding: '10px 20px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Save Client Data</button>
        </form>
      </div>

      {/* Admin Visual CRM Spreadsheet Grid */}
      <h3>Admin Workspace Pipeline Grid</h3>
      <table border="1" cellPadding="12" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', borderRadius: '4px', overflow: 'hidden', border: '1px solid #ddd' }}>
        <thead style={{ background: '#343a40', color: 'white' }}>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Source Channel</th>
            <th>Pipeline Status Action</th>
            <th>Remove</th>
          </tr>
        </thead>
        <tbody>
          {leads.length === 0 ? (
            <tr><td colSpan="5" style={{ textAlign: 'center', color: '#6c757d', fontStyle: 'italic' }}>No customer accounts tracked. Create a test lead above!</td></tr>
          ) : (
            leads.map((lead) => (
              <tr key={lead._id}>
                <td>{lead.name}</td>
                <td>{lead.email}</td>
                <td>{lead.source}</td>
                <td>
                  <select 
                    value={lead.status} 
                    onChange={(e) => handleStatusChange(lead._id, e.target.value)}
                    style={{ 
                      padding: '6px', 
                      borderRadius: '4px', 
                      fontWeight: 'bold', 
                      border: '1px solid #999',
                      cursor: 'pointer',
                      background: lead.status === 'new' ? '#fff3cd' : lead.status === 'contacted' ? '#cff4fc' : '#d1e7dd',
                      color: lead.status === 'new' ? '#856404' : lead.status === 'contacted' ? '#055160' : '#0f5132'
                    }}
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="converted">Converted</option>
                  </select>
                </td>
                <td>
                  {/* Delete interactive action button */}
                  <button 
                    onClick={() => handleDeleteLead(lead._id)}
                    style={{ background: '#dc3545', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                  >
                    🗑 Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default App;
