import React from "react";
import { Metadata } from "next";
import Header from "@/components/Layout/Header";
import PageHero from "@/components/Legal/PageHero";
import SectionContainer from "@/components/Legal/SectionContainer";
import LegalSection from "@/components/Legal/LegalSection";

export const metadata: Metadata = {
  title: "Privacy Policy | Buzzlink Task Manager",
  description:
    "Learn how Buzzlink Task Manager collects, uses, stores, and protects your personal and business information.",
};

const PRIVACY_SECTIONS = [
  {
    id: "information-collection",
    number: "01",
    title: "Information We Collect",
    content: (
      <p>
        Buzzlink Task Manager may collect information that you provide when
        creating an account, managing your organization, creating and assigning
        tasks, managing projects and clients, or contacting us. This may
        include your name, email address, phone number, company or organization
        details, task information, project information, client information,
        user roles, permissions, and other information necessary to provide and
        operate the platform. We may also collect technical information such as
        IP address, browser type, device information, and usage data to improve
        the performance and security of our services.
      </p>
    ),
  },
  {
    id: "how-we-use-information",
    number: "02",
    title: "How We Use Your Information",
    content: (
      <p>
        We use collected information to create and manage user accounts,
        provide task and project management functionality, assign and track
        tasks, manage clients and users, provide notifications and updates,
        maintain platform security, troubleshoot technical issues, improve our
        services, provide customer support, and comply with applicable legal
        requirements. We only use personal information for legitimate business
        and operational purposes.
      </p>
    ),
  },
  {
    id: "business-information",
    number: "03",
    title: "Business & Task Information",
    content: (
      <p>
        Buzzlink Task Manager allows organizations to store business-related
        information including projects, tasks, clients, employees, comments,
        priorities, due dates, statuses, attachments, and other work-related
        information. This information is used to provide the task management
        features requested by your organization and its authorized users.
      </p>
    ),
  },
  {
    id: "sharing-information",
    number: "04",
    title: "Sharing of Information",
    content: (
      <p>
        We do not sell or rent your personal information. Information may be
        shared with trusted technology, hosting, authentication, communication,
        analytics, or other service providers when necessary to operate and
        maintain Buzzlink Task Manager. Information may also be disclosed where
        required by law, regulation, legal process, or to protect the rights,
        security, and integrity of our users and services.
      </p>
    ),
  },
  {
    id: "cookies",
    number: "05",
    title: "Cookies & Tracking Technologies",
    content: (
      <p>
        Buzzlink Task Manager may use cookies and similar technologies to
        maintain user sessions, remember preferences, improve functionality,
        analyze usage, and enhance the security and performance of the
        platform. You may control cookies through your browser settings;
        however, disabling certain cookies may prevent some features of the
        platform from functioning correctly.
      </p>
    ),
  },
  {
    id: "data-security",
    number: "06",
    title: "Data Security",
    content: (
      <p>
        We take reasonable technical and organizational measures to protect
        personal and business information from unauthorized access,
        modification, disclosure, loss, or misuse. These measures may include
        access controls, authentication mechanisms, encryption where
        appropriate, and secure infrastructure. However, no internet-based
        service or storage system can guarantee complete or absolute security.
      </p>
    ),
  },
  {
    id: "data-retention",
    number: "07",
    title: "Data Retention",
    content: (
      <p>
        We retain information for as long as necessary to provide our services,
        maintain business and operational records, comply with legal
        obligations, resolve disputes, enforce agreements, and maintain
        legitimate business records. The retention period may vary depending on
        the type of information and the requirements of the organization using
        the platform.
      </p>
    ),
  },
  {
    id: "account-access",
    number: "08",
    title: "Account Access & User Responsibilities",
    content: (
      <p>
        Users are responsible for keeping their account credentials
        confidential and for ensuring that information provided through their
        account is accurate and appropriate. Organization administrators may
        manage user access, roles, permissions, and other account-related
        settings. Users should immediately notify the appropriate administrator
        or Buzzlink support team if they believe their account has been
        accessed without authorization.
      </p>
    ),
  },
  {
    id: "third-party-services",
    number: "09",
    title: "Third-Party Services & Links",
    content: (
      <p>
        Buzzlink Task Manager may use or integrate with third-party services
        such as hosting providers, authentication services, email or
        notification providers, analytics services, payment providers, or
        other technology services. Third-party services may process information
        according to their own terms and privacy policies. We recommend
        reviewing the privacy policies of any third-party service you use
        through the platform.
      </p>
    ),
  },
  {
    id: "privacy-rights",
    number: "10",
    title: "Your Privacy Rights",
    content: (
      <p>
        Depending on applicable law, you may have rights regarding your
        personal information, including the right to request access,
        correction, deletion, restriction of processing, or other applicable
        privacy rights. Requests may be submitted through our official support
        channels. Where information is controlled by an organization using
        Buzzlink Task Manager, certain requests may need to be directed to that
        organization or account administrator.
      </p>
    ),
  },
  {
    id: "children-privacy",
    number: "11",
    title: "Children's Privacy",
    content: (
      <p>
        Buzzlink Task Manager is intended for business and professional use.
        The platform is not designed for children, and we do not knowingly
        collect personal information from children where prohibited by
        applicable law. If we become aware that information has been collected
        from a child in circumstances where it should not have been, we will
        take reasonable steps to address and remove such information.
      </p>
    ),
  },
  {
    id: "policy-changes",
    number: "12",
    title: "Changes to This Privacy Policy",
    content: (
      <p>
        We may update this Privacy Policy from time to time to reflect changes
        to our platform, services, legal requirements, or business practices.
        Any updated version will be published on this page with the revised
        effective date where appropriate. Your continued use of Buzzlink Task
        Manager after an update may constitute acceptance of the revised
        policy to the extent permitted by applicable law.
      </p>
    ),
  },
  {
    id: "contact",
    number: "13",
    title: "Contact Us",
    content: (
      <>
        <p>
          If you have questions, concerns, or requests regarding this Privacy
          Policy or the way Buzzlink Task Manager handles information, please
          contact our support team through the official Buzzlink support
          channels.
        </p>

        <ul className="mt-4 list-disc space-y-2 pl-5">
          <li>Buzzlink Task Manager</li>
          <li>
            Email: hello@buzzlinkstudios.com
          </li>
          <li>
            Website: Buzzlink Task Manager
          </li>
        </ul>
      </>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <>
      <Header />

      <main className="min-h-screen bg-[#090A0C]">
        <PageHero
          title="Privacy Policy"
          breadcrumb="Home / Privacy Policy"
        />

        <SectionContainer>
          {PRIVACY_SECTIONS.map((section) => (
            <LegalSection
              key={section.id}
              id={section.id}
              number={section.number}
              title={section.title}
            >
              {section.content}
            </LegalSection>
          ))}
        </SectionContainer>
      </main>
    </>
  );
}