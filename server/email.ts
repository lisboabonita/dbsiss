import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM_EMAIL = "Lisboa Bonita Tours <onboarding@resend.dev>";

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailOptions): Promise<boolean> {
  try {
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject,
      html,
    });

    if (error) {
      console.error("Error sending email:", error);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Failed to send email:", error);
    return false;
  }
}

export async function sendNewTourNotification(
  subscribers: { email: string; language: string }[],
  tour: { title: string; titlePl?: string | null; titleEs?: string | null; titlePt?: string | null; description: string; descriptionPl?: string | null; descriptionEs?: string | null; descriptionPt?: string | null; price: number }
): Promise<{ sent: number; failed: number }> {
  let sent = 0;
  let failed = 0;

  const getSubject = (lang: string) => {
    switch (lang) {
      case "pl": return `Nowa wycieczka: ${tour.titlePl || tour.title}`;
      case "es": return `Nuevo tour: ${tour.titleEs || tour.title}`;
      case "pt": return `Novo passeio: ${tour.titlePt || tour.title}`;
      default: return `New Tour: ${tour.title}`;
    }
  };

  const getTitle = (lang: string) => {
    switch (lang) {
      case "pl": return tour.titlePl || tour.title;
      case "es": return tour.titleEs || tour.title;
      case "pt": return tour.titlePt || tour.title;
      default: return tour.title;
    }
  };

  const getDescription = (lang: string) => {
    switch (lang) {
      case "pl": return tour.descriptionPl || tour.description;
      case "es": return tour.descriptionEs || tour.description;
      case "pt": return tour.descriptionPt || tour.description;
      default: return tour.description;
    }
  };

  const getHtml = (lang: string) => {
    const title = getTitle(lang);
    const description = getDescription(lang);
    const ctaText = lang === "pl" ? "Zobacz więcej" : lang === "es" ? "Ver más" : lang === "pt" ? "Saiba mais" : "Learn more";
    const priceLabel = lang === "pl" ? "Cena od" : lang === "es" ? "Precio desde" : lang === "pt" ? "Preço a partir de" : "Price from";
    const greeting = lang === "pl" ? "Cześć!" : lang === "es" ? "¡Hola!" : lang === "pt" ? "Olá!" : "Hello!";
    const intro = lang === "pl" 
      ? "Mamy dla Ciebie nową wycieczkę!" 
      : lang === "es" 
      ? "¡Tenemos un nuevo tour para ti!" 
      : lang === "pt"
      ? "Temos um novo passeio para você!"
      : "We have a new tour for you!";

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin: 0; padding: 0; background-color: #0f172a; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
        <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #3b82f6; font-size: 28px; margin: 0;">Lisboa Bonita Tours</h1>
          </div>
          
          <div style="background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); border-radius: 16px; padding: 30px; border: 1px solid #334155;">
            <p style="color: #94a3b8; font-size: 16px; margin: 0 0 10px 0;">${greeting}</p>
            <p style="color: #e2e8f0; font-size: 18px; margin: 0 0 25px 0;">${intro}</p>
            
            <h2 style="color: #ffffff; font-size: 24px; margin: 0 0 15px 0;">${title}</h2>
            <p style="color: #94a3b8; font-size: 14px; line-height: 1.6; margin: 0 0 20px 0;">
              ${description.substring(0, 200)}${description.length > 200 ? '...' : ''}
            </p>
            
            <div style="background: #3b82f6; display: inline-block; padding: 8px 20px; border-radius: 8px; margin-bottom: 25px;">
              <span style="color: #ffffff; font-size: 14px;">${priceLabel}: </span>
              <span style="color: #ffffff; font-size: 20px; font-weight: bold;">${tour.price}€</span>
            </div>
            
            <div style="text-align: center;">
              <a href="https://lisboabonitatours.replit.app/tours" 
                 style="display: inline-block; background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%); color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 16px;">
                ${ctaText}
              </a>
            </div>
          </div>
          
          <div style="text-align: center; margin-top: 30px;">
            <p style="color: #64748b; font-size: 12px; margin: 0;">
              Lisboa Bonita Tours | Lizbona, Portugalia
            </p>
            <p style="color: #475569; font-size: 11px; margin: 10px 0 0 0;">
              <a href="https://lisboabonitatours.replit.app/unsubscribe" style="color: #475569;">Unsubscribe</a>
            </p>
          </div>
        </div>
      </body>
      </html>
    `;
  };

  for (const subscriber of subscribers) {
    const success = await sendEmail({
      to: subscriber.email,
      subject: getSubject(subscriber.language),
      html: getHtml(subscriber.language),
    });
    if (success) {
      sent++;
    } else {
      failed++;
    }
  }

  return { sent, failed };
}
