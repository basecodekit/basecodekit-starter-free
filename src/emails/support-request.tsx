import { Body, Container, Head, Heading, Html, Preview, Section, Text } from "@react-email/components";
import { DEFAULT_EMAIL_BRAND, EmailLogo, type EmailBrand } from "./brand";

interface SupportRequestEmailProps {
  siteName: string;
  brand?: EmailBrand;
  fromName: string;
  fromEmail: string;
  orgName: string | null;
  subject: string;
  message: string;
}

/** A Help page message, sent to the app's support inbox. Replying answers
 * the person who wrote (Reply-To). */
export function SupportRequestEmail({ siteName, brand = DEFAULT_EMAIL_BRAND, fromName, fromEmail, orgName, subject, message }: SupportRequestEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>
        {fromName}: {subject}
      </Preview>
      <Body style={{ fontFamily: "sans-serif", backgroundColor: "#f4f4f5" }}>
        <Container style={{ backgroundColor: "#ffffff", padding: "32px", borderRadius: "8px", maxWidth: "560px" }}>
          <EmailLogo brand={brand} alt={siteName} />
          <Heading style={{ fontSize: "18px" }}>{subject}</Heading>
          <Text style={{ fontSize: "13px", color: "#71717a" }}>
            From {fromName} &lt;{fromEmail}&gt;
            {orgName ? ` · ${orgName}` : ""} · sent from the {siteName} Help page. Reply to answer them.
          </Text>
          <Section style={{ borderTop: "1px solid #e4e4e7", paddingTop: "8px" }}>
            {message.split(/\r?\n/).map((line, index) => (
              <Text key={index} style={{ fontSize: "14px", color: "#18181b", margin: "0 0 4px", whiteSpace: "pre-wrap" }}>
                {line || " "}
              </Text>
            ))}
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
