"use client";

import { useState } from "react";
import Image from "next/image";
import workspacePhoto from "../../../public/login-workspace.webp";
import sellersBuddyLogo from "../../../public/sellers-buddy-logo.webp";

const workflow = ["Lead", "Follow-up", "Onboarding", "Billing", "Activation", "Projects", "Tasks", "Delivery"];

export function HeroPanel({ name }: { name: string }) {
  const [photoLoaded, setPhotoLoaded] = useState(false);
  return (
    <section className="auth-hero" aria-label={name}>
      <Image
        src={workspacePhoto}
        alt=""
        fill
        priority
        sizes="55vw"
        quality={82}
        placeholder="blur"
        className="auth-hero-photo"
        data-loaded={photoLoaded}
        onLoad={() => setPhotoLoaded(true)}
      />
      <a
        className="auth-brand"
        href="https://sellersbuddy.in/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${name} website (opens in a new tab)`}
      >
        <span className="auth-brand-wordmark">
          <Image src={sellersBuddyLogo} alt={name} width={790} height={172} unoptimized className="auth-brand-logo" />
        </span>
      </a>
      <div className="auth-hero-content">
        <h2>
          <span>Know who owns every</span>{" "}
          <span>client, project and task.</span>
        </h2>
        <div className="auth-workflow">
          <ol aria-label="Client workflow">
            {workflow.map(stage => <li key={stage}>{stage}</li>)}
          </ol>
        </div>
      </div>
    </section>
  );
}
