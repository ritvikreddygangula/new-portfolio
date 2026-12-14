import { ContactForm } from "@/components/contact-form";
import { CopyEmail } from "@/components/copy-email";
import { site } from "@/data/site";
import styles from "./contact-section.module.css";

export function ContactSection() {
  return (
    <section id="contact" className={`section contact ${styles.contact}`} aria-labelledby="contact-title" tabIndex={-1}>
      <div className={styles.layout}>
        <div className="contact__invitation">
          <h2 id="contact-title">Building something<br />I could <em>help with?</em></h2>
          <p className="contact__lede">Let’s talk about backend systems, AI agents, or your next project.</p>

          <div className="contact__actions">
            <a className="btn btn--solid" href={`mailto:${site.email}`}>
              <span>Start a conversation</span>
              <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <path d="M4 16 16 4M4 4h12v12" />
              </svg>
            </a>
            <a className="link" href={site.resume} target="_blank" rel="noopener noreferrer">View resume</a>
            <a className="link" href={site.linkedin.href} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a className="link" href={site.x.href} target="_blank" rel="noopener noreferrer">X</a>
          </div>

          <a className="contact__email" href={`mailto:${site.email}`}>{site.email}</a>
          <CopyEmail email={site.email} />
        </div>

        <div className={styles.message} aria-labelledby="contact-form-title">
          <h3 id="contact-form-title">Leave a message.</h3>
          <ContactForm endpoint={site.formEndpoint} />
        </div>
      </div>
    </section>
  );
}
