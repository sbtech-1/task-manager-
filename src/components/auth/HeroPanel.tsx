"use client";

import { useState } from "react";
import Image from "next/image";
import { BrandMark } from "@/components/layout/Brand";
import workspacePhoto from "../../../public/login-workspace.webp";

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
        quality={80}
        placeholder="blur"
        className="auth-hero-photo"
        data-loaded={photoLoaded}
        onLoad={() => setPhotoLoaded(true)}
      />
      <div className="auth-brand"><BrandMark size={38} />{name}</div>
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
