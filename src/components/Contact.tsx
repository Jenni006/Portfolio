import { FormEvent, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EMAIL } from '../data/contact';

gsap.registerPlugin(ScrollTrigger);

type Status = 'idle' | 'sending' | 'sent' | 'error';
const KEY = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const [status, setStatus] = useState<Status>('idle');
  const q = (s: string) => root.current!.querySelector<HTMLElement>(s)!;

  // Flap folds back, then the glass letter pops up out of the envelope and stays put.
  const openLetter = () => {
    gsap.timeline()
      .to(q('.flap'), { rotationX: 180, duration: 0.8, ease: 'power2.inOut' })
      .set(q('.flap-wrap'), { zIndex: 1 })
      .fromTo(q('.letter'), { autoAlpha: 0, y: 170, scale: 0.92 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.1, ease: 'back.out(1.3)' }, '-=0.1')
      .fromTo(root.current!.querySelectorAll('.lt-in'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08 }, '-=0.6');
  };

  // After sending: the letter slips back in and the flap closes.
  const closeLetter = () => {
    gsap.to(q('.letter'), { autoAlpha: 0, y: 170, scale: 0.92, duration: 0.7, ease: 'power2.in' });
    gsap.set(q('.flap-wrap'), { zIndex: 4, delay: 0.5 });
    gsap.to(q('.flap'), { rotationX: 0, duration: 0.7, ease: 'power2.inOut', delay: 0.5 });
  };

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { // finished state, no animation
      gsap.set(q('.flap'), { rotationX: 180 });
      gsap.set(q('.flap-wrap'), { zIndex: 1 });
      gsap.set(q('.letter'), { autoAlpha: 1 });
      return;
    }
    const ctx = gsap.context(() => {
      gsap.timeline({ scrollTrigger: { trigger: '.c-stage', start: 'top 70%', once: true } })
        .fromTo('.c-in', { opacity: 0, y: 70, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 1, ease: 'power3.out' })
        .call(openLetter, undefined, '+=0.15');
    }, root);
    return () => ctx.revert();
  }, []);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, fd = new FormData(form);
    if (fd.get('botcheck')) return; // honeypot: bots fill this in
    setStatus('sending');
    if (!KEY) { // no key yet: open the mail app with the message filled in
      const body = encodeURIComponent(`${fd.get('message')}\n\n${fd.get('name')} (${fd.get('email')})`);
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Hello from your portfolio')}&body=${body}`;
      setStatus('idle');
      return;
    }
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: KEY, from_name: 'Portfolio', subject: `Portfolio message from ${fd.get('name')}`,
          name: fd.get('name'), email: fd.get('email'), message: fd.get('message'),
        }),
      });
      const data = await res.json();
      if (data.success) { form.reset(); setStatus('sent'); closeLetter(); } else setStatus('error');
    } catch { setStatus('error'); }
  };

  return (
    <section className="slide contact" ref={root} aria-label="Contact">
      <div className="inner">
        <h2 className="ach-h serif"><span className="ln"><span>A Line to the <em className="alt">Future</em></span></span></h2>
        <p className="ach-sub fade">Good things often start with a conversation.</p>

        <div className="c-stage">
          <div className="c-in">
            <div className="c-fl">
              <form className="letter" onSubmit={submit}>
                <p className="lt-in lt-label">Write me a message</p>
                <div className="lt-in lt-grid">
                  <label className="lt-field"><span>Your name</span><input name="name" required autoComplete="name" maxLength={80} /></label>
                  <label className="lt-field"><span>Your email</span><input name="email" type="email" required autoComplete="email" maxLength={120} /></label>
                </div>
                <label className="lt-in lt-field lt-msg"><span>Message</span><textarea name="message" required rows={4} maxLength={2000} /></label>
                <input className="hp" type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                <div className="lt-in lt-foot">
                  <button className="lt-send" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send message'}</button>
                  {status === 'error' && <p className="lt-err" role="alert">Couldn’t send that. Please try again, or email {EMAIL}.</p>}
                </div>
              </form>

              <div className="c-env">
                <div className="env-back" />
                <div className="pocket">
                  {status === 'sent' ? (
                    <>
                      <p className="pk-ok">Message sent</p>
                      <p className="pk-to">I'll pick this up from here. Thank you!</p>
                      <button className="pk-btn" type="button" onClick={() => { setStatus('idle'); openLetter(); }}>Write another</button>
                    </>
                  ) : (
                    <>
                      <span className="pk-stamp" aria-hidden="true" />
                      <p className="pk-to">To</p>
                      <p className="pk-name">Jennifer Stanly</p>
                    </>
                  )}
                </div>
                <div className="flap-wrap" aria-hidden="true"><div className="flap" /></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}