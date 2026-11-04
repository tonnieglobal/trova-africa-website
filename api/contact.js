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
    name: "Trova Africa Limited",
  };

  const recipients = [
    {
      email: "info@trovaafrica.com",
    }
  ];

  try {
    // Send email to team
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

    // Send auto-reply to the person who submitted the form
    await client.send({
      from: sender,
      to: [{ email: email }],
      subject: "Thank you for contacting Trova Africa Limited",
      html: `
        <h2>Thank You for Contacting Us</h2>
        <p>Dear ${name},</p>
        <p>We have received your email and a team member will reach out to you soon.</p>
        <p><strong>Your submitted information:</strong></p>
        <p><strong>Company:</strong> ${company || 'Not provided'}</p>
        <p><strong>Service Interested In:</strong> ${service || 'Not specified'}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
        <br>
        <p>Best regards,<br><strong>Trova Africa Limited</strong></p>
        <p>Email: hello@trovaafrica.com<br>Phone: +2348037927014, +2348159053320<br>Tel: (020)-14131875<br>Location: E10 Adeniran Ogunsanya St, Surulere Lagos Nigeria.</p>
      `,
      text: `
        Thank You for Contacting Us
        
        Dear ${name},
        
        We have received your email and a team member will reach out to you soon.
        
        Your submitted information:
        Company: ${company || 'Not provided'}
        Service Interested In: ${service || 'Not specified'}
        Message: ${message}
        
        Best regards,
        Trova Africa Limited
        
        Email: hello@trovaafrica.com
        Phone: +2348037927014, +2348159053320
        Tel: (020)-14131875
        Location: E10 Adeniran Ogunsanya St, Surulere Lagos Nigeria.
      `,
      category: "Auto-Reply",
    });

    res.status(200).json({ message: 'Email sent successfully' });
  } catch (error) {
    console.error('Error sending email:', error);
    res.status(500).json({ message: 'Error sending email' });
  }
}
