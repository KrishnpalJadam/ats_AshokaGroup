import { Building2, ShieldCheck } from 'lucide-react';
import { Outlet } from 'react-router-dom';
import { BrandLogo } from '../components';

export function AuthLayout() {
  return (
    <div className="auth-page">
      <aside className="auth-showcase">
        <div>
          <img src="/images/logo.png" alt="Ashoka Group Logo" width={120} />
          <div className="auth-showcase__content">
            <span className="auth-showcase__eyebrow">Ashoka Group HR Platform</span>
            <h1 className="auth-showcase__title">
              Unified Talent &amp; Recruitment Operations
            </h1>
            <p className="auth-showcase__subtitle">
              Manage end-to-end hiring across Ashoka Group corporate teams, company-owned outlets,
              and partner franchise networks from one centralized HR workspace.
            </p>

            <div className="auth-showcase__cards">
              <div className="auth-showcase__card">
                <div className="auth-showcase__card-title">
                  <Building2 size={16} color="#E2F3EA" />
                  <span>Ashoka Internal Workspace</span>
                </div>
                <p className="auth-showcase__card-desc">
                  Corporate, shared services, and company-managed brand hiring led by Ashoka HR.
                </p>
              </div>
              <div className="auth-showcase__card">
                <div className="auth-showcase__card-title">
                  <ShieldCheck size={16} color="#E2F3EA" />
                  <span>External Franchise / Client Workspace</span>
                </div>
                <p className="auth-showcase__card-desc">
                  Centralized franchise recruitment managed by Ashoka Group HR with isolated records.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-showcase__footer">
          &copy; 2026 Ashoka Group. All rights reserved. &middot; ATS v1.0.0
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-mobile-brand">
          <BrandLogo variant="dark" />
        </div>
        <Outlet />
      </main>
    </div>
  );
}
