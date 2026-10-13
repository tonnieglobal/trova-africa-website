const { MailtrapClient } = require("mailtrap");

const TOKEN = "df7eddec3f8f25be796348f25bca89bc";

const client = new MailtrapClient({
  token: TOKEN,
});

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { name, email, company, service, message } = req.body;

  // Validate required fields
  if (!name || !email || !message) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const sender = {
    email: "hello@trovaafrica.com",
    name: "Trova Africa Website",
  };

  const recipients = [
    {
      email: "trovaafricalimited@gmail.com",
    }
  ];

  try {
    await client.send({
      from: sender,
      to: recipients,
      subject: `New Contact Form Submission from ${name}`,
      html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Company:</strong> ${company || 'Not provided'}</p>
        <p><strong>Service Interested In:</strong> ${service || 'Not specified'}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
      `,
      text: `
        New Contact Form Submission
        
        Name: ${name}
        Email: ${email}
        Company: ${company || 'Not provided'}
        Service Interested In: ${service || 'Not specified'}
        
        Message:
        ${message}
      `,
      category: "Contact Form",
    });

    res.status(200).json({ message: 'Email sent successfully' });
  } catch (error) {
    console.error('Error sending email:', error);
    res.status(500).json({ message: 'Error sending email' });
  }
}
