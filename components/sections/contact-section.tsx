import { ContactForm } from "@/components/contact-form";
import { CopyEmail } from "@/components/copy-email";
import { contact, site } from "@/data/site";

export function ContactSection() {
  return (
    <section id="contact" className="wrap contact" aria-labelledby="contact-title" tabIndex={-1}>
      <div className="contact__say">
        <h2 id="contact-title" className="title title--big">{contact.heading}</h2>
        <p>{contact.line}</p>
        <a className="contact__email taut" href={`mailto:${site.email}`}>{site.email}</a>
        <CopyEmail email={site.email} />
      </div>
      <ContactForm endpoint={site.formEndpoint} />
    </section>
  );
}
