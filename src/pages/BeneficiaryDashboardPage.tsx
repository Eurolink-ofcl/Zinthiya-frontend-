import React, { useState, useEffect, useMemo, useRef } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import {
  BENEFICIARY_LANGUAGES,
  BENEFICIARY_TRANSLATIONS,
  getBeneficiaryText,
  translateAssistanceType,
  translateStatus,
  translateAdvocateName,
  translateAssistanceTitle,
  translateMilestoneStep,
  translateDisbursementMethod,
  translateTrusteeAuthority,
  translatePermittedUse,
  translateDefaultPurpose,
  translateValidity,
  translateFunder,
  translateHousingTenure,
  translateContactMethod,
  translateContactHours,
  translateUrgencyLevel,
  translateDate,
  translateNotificationTitle,
  translateNotificationBody,
  SupportedLanguage
} from "../lib/beneficiaryTranslations";
import {
  HeartHandshake,
  ShieldCheck,
  Check,
  Clock,
  ArrowRight,
  User,
  X,
  Menu,
  LayoutDashboard,
  Compass,
  FileText,
  Settings,
  LogOut,
  PhoneCall,
  Search,
  Info,
  AlertCircle,
  Download,
  Calendar,
  Sparkles,
  Heart,
  Lock,
  Wallet,
  History,
  MessagesSquare,
  Bell,
  Languages,
  HandHeart,
  CreditCard,
  Send,
  Paperclip,
  Eye,
  EyeOff,
  MapPin,
  Mail,
  Mic,
  Play,
  Pause,
  Volume2,
  Globe,
  RefreshCw
} from "../components/Icons";

const LANGUAGE_LABELS: { [code: string]: string } = {
  en: "English (UK)",
  ml: "മലയാളം (Malayalam)",
  hi: "हिन्दी (Hindi)",
  ta: "தமிழ் (Tamil)",
  ar: "العربية (Arabic)",
  gu: "ગુજરાતી (Gujarati)",
  ur: "اردو (Urdu)",
  pa: "ਪੰਜਾਬੀ (Punjabi)",
  bn: "বাংলা (Bengali)",
  so: "Af-Soomaali (Somali)",
  pl: "Polski (Polish)",
  fr: "Français (French)",
  es: "Español (Spanish)",
};

function formatBytes(bytes: number, decimals = 1): string {
  if (!bytes || bytes === 0) return "0 B";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

function createPlayableAudioUrl(url: string): string {
  if (!url) return "";
  if (!url.startsWith("data:")) return url;

  try {
    const commaIndex = url.indexOf(",");
    if (commaIndex === -1) return url;

    const header = url.slice(0, commaIndex);
    const base64Data = url.slice(commaIndex + 1);

    let mime = "audio/webm";
    const mimeMatch = header.match(/^data:(audio\/[a-zA-Z0-9.+-]+)/);
    if (mimeMatch && mimeMatch[1]) {
      mime = mimeMatch[1];
    }

    const binaryString = atob(base64Data);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    const blob = new Blob([bytes], { type: mime });
    return URL.createObjectURL(blob);
  } catch (err) {
    console.error("Error creating Blob URL from base64 audio:", err);
    return url;
  }
}

function downloadAwardLetterPDF(item: any, beneficiary: any) {
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    alert("Please allow pop-ups in your browser to view and print your official Award Letter.");
    return;
  }

  const ref = item?.reference || "ZT-ALC-NOTICE";
  const title = item?.title || "Emergency Hardship Relief Grant";
  const amount = item?.amountGBP || (item?.allocatedAmount ? `£${item.allocatedAmount}` : "£100.00");
  const purpose = item?.purpose || "Emergency trustee relief grant allocated directly to verified beneficiary account.";
  const date = item?.allocationDate || new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  const status = (item?.status || "Approved").toUpperCase();
  const caseworker = item?.caseworker || beneficiary?.caseWorker || "Dedicated Crisis Advocate";
  const funder = item?.funder || "The Zinthiya Trust Community Hardship Fund";
  const authorizationBody = item?.authorizationBody || "Approved by Zinthiya Trustees Relief Committee";
  const disbursementMethod = item?.disbursementMethod || "Scheduled BACS / Relief Voucher Dispatch";
  const usageGuidelines = item?.usageGuidelines || "Restricted to authorized emergency household essentials, utility debt relief, and crisis family welfare.";
  const validUntil = item?.validUntil || "Current Welfare Period";

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Award Letter - ${ref} - The Zinthiya Trust</title>
  <style>
    @page { size: A4 portrait; margin: 15mm; }
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #1e293b;
      margin: 0;
      padding: 30px;
      background: #ffffff;
      line-height: 1.5;
      font-size: 13px;
    }
    .header-table {
      width: 100%;
      border-bottom: 2.5px solid #E6127E;
      padding-bottom: 16px;
      margin-bottom: 22px;
    }
    .brand-title {
      font-size: 26px;
      font-weight: 900;
      color: #E6127E;
      letter-spacing: -0.5px;
      margin: 0;
    }
    .brand-sub {
      font-size: 11px;
      color: #64748b;
      font-weight: 600;
      margin-top: 3px;
    }
    .header-right {
      text-align: right;
      font-size: 11px;
      color: #475569;
      line-height: 1.45;
    }
    .award-banner {
      background: #FFF5F9;
      border: 1.5px solid rgba(230, 18, 126, 0.25);
      border-radius: 12px;
      padding: 14px 20px;
      margin-bottom: 22px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .award-heading {
      font-size: 16px;
      font-weight: 900;
      color: #241221;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin: 0;
    }
    .ref-badge {
      font-family: monospace;
      font-size: 12px;
      color: #64748b;
      font-weight: 700;
      margin-top: 2px;
    }
    .status-pill {
      display: inline-block;
      padding: 5px 14px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 800;
      background: #ECFDF5;
      color: #065F46;
      border: 1px solid #A7F3D0;
    }
    .section-title {
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      color: #E6127E;
      letter-spacing: 0.7px;
      margin: 18px 0 8px 0;
      border-bottom: 1px solid #F1F5F9;
      padding-bottom: 4px;
    }
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-bottom: 16px;
    }
    .info-item {
      padding: 8px 12px;
      background: #F8FAFC;
      border-radius: 8px;
      border: 1px solid #F1F5F9;
    }
    .info-label {
      font-size: 10px;
      font-weight: 700;
      color: #64748b;
      text-transform: uppercase;
    }
    .info-val {
      font-size: 13px;
      font-weight: 800;
      color: #0f172a;
      margin-top: 2px;
    }
    .grant-box {
      background: #FDF2F8;
      border: 2px solid #FBCFE8;
      border-radius: 12px;
      padding: 16px 20px;
      text-align: center;
      margin: 20px 0;
    }
    .grant-amount {
      font-size: 32px;
      font-weight: 900;
      color: #E6127E;
      margin: 2px 0;
    }
    .terms-box {
      font-size: 11px;
      color: #475569;
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 8px;
      padding: 12px 16px;
      line-height: 1.55;
    }
    .footer-section {
      margin-top: 36px;
      padding-top: 16px;
      border-top: 1px solid #E2E8F0;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      font-size: 11px;
      color: #64748b;
    }
    .signature-area {
      text-align: right;
    }
    .sign-line {
      width: 180px;
      border-top: 1.5px solid #0f172a;
      margin: 28px 0 4px auto;
    }
    .print-bar {
      margin-bottom: 20px;
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }
    .btn-print {
      background: #E6127E;
      color: #ffffff;
      border: none;
      padding: 10px 20px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 800;
      cursor: pointer;
    }
    @media print {
      body { padding: 0; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="no-print print-bar">
    <button class="btn-print" onclick="window.print()">🖨️ Print / Save as PDF</button>
  </div>

  <table class="header-table">
    <tr>
      <td style="vertical-align: top;">
        <h1 class="brand-title">Zinthiya Trust</h1>
        <div class="brand-sub">Client Care & Welfare Relief Portal • Registered Charity No. 1137350</div>
      </td>
      <td class="header-right" style="vertical-align: top;">
        <strong>The Zinthiya Trust</strong><br>
        12 Bishop Street, Town Hall Square<br>
        Leicester LE1 6AF, United Kingdom<br>
        Casework Desk: 0116 254 5168 | info@zinthiyatrust.org
      </td>
    </tr>
  </table>

  <div class="award-banner">
    <div>
      <h2 class="award-heading">Official Support Allocation Notice</h2>
      <div class="ref-badge">Allocation Reference: ${ref}</div>
    </div>
    <div>
      <span class="status-pill">${status}</span>
    </div>
  </div>

  <div class="section-title">Beneficiary Particulars</div>
  <div class="info-grid">
    <div class="info-item">
      <div class="info-label">Beneficiary Full Name</div>
      <div class="info-val">${beneficiary?.fullName || "Verified Beneficiary"}</div>
    </div>
    <div class="info-item">
      <div class="info-label">Beneficiary Client ID</div>
      <div class="info-val">${beneficiary?.referenceId || "ZT-BEN-2DA6F"}</div>
    </div>
    <div class="info-item">
      <div class="info-label">Assigned Casework Advocate</div>
      <div class="info-val">${caseworker}</div>
    </div>
    <div class="info-item">
      <div class="info-label">Registered Welfare Postcode / Area</div>
      <div class="info-val">${beneficiary?.postcode || beneficiary?.townCity || "Leicester, UK"}</div>
    </div>
  </div>

  <div class="grant-box">
    <div class="info-label" style="color: #9D174D;">Approved Hardship Allocation</div>
    <div class="grant-amount">${amount}</div>
    <div style="font-size: 12px; font-weight: 700; color: #701A75; margin-top: 4px;">
      ${title}
    </div>
  </div>

  <div class="section-title">Support Governance & Authorization</div>
  <div class="info-grid">
    <div class="info-item">
      <div class="info-label">Allocation Date</div>
      <div class="info-val">${date}</div>
    </div>
    <div class="info-item">
      <div class="info-label">Validity Period</div>
      <div class="info-val">Valid Through: ${validUntil}</div>
    </div>
    <div class="info-item" style="grid-column: span 2;">
      <div class="info-label">Funding Partner</div>
      <div class="info-val">${funder}</div>
    </div>
    <div class="info-item" style="grid-column: span 2;">
      <div class="info-label">Trustee Authority Body</div>
      <div class="info-val">${authorizationBody}</div>
    </div>
    <div class="info-item" style="grid-column: span 2;">
      <div class="info-label">Disbursement Method</div>
      <div class="info-val">${disbursementMethod}</div>
    </div>
    <div class="info-item" style="grid-column: span 2;">
      <div class="info-label">Purpose of Support Allocation</div>
      <div class="info-val">${purpose}</div>
    </div>
  </div>

  <div class="section-title">Permitted Use & Terms of Relief</div>
  <div class="terms-box">
    ${usageGuidelines}
    <br><br>
    <em>This award notice is certified under the Zinthiya Trust Client Care Charter, UK Charity Commission regulations, and the Data Protection Act 2018. Unauthorized alteration or misuse of this certificate is strictly prohibited.</em>
  </div>

  <div class="footer-section">
    <div>
      <strong>Certified Official Notice</strong><br>
      The Zinthiya Trust • Care Charter Certified<br>
      Issued in Leicester, United Kingdom
    </div>
    <div class="signature-area">
      <div class="sign-line"></div>
      <strong>Authorized Welfare Officer</strong><br>
      The Zinthiya Trust Casework Team
    </div>
  </div>

  <script>
    window.onload = function() {
      setTimeout(function() {
        window.print();
      }, 500);
    };
  </script>
</body>
</html>`;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}

function downloadAssistanceHistorySummaryPDF(records: any[], beneficiary: any) {
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    alert("Please allow pop-ups in your browser to view and print your Assistance History Summary.");
    return;
  }

  const rows = (records || []).map((r) => `
    <tr>
      <td style="padding: 10px 12px; border-bottom: 1px solid #f1f5f9; font-weight: 700;">${r.title || "Support Grant"}</td>
      <td style="padding: 10px 12px; border-bottom: 1px solid #f1f5f9; font-family: monospace; font-size: 11px;">${r.reference || "REF"}</td>
      <td style="padding: 10px 12px; border-bottom: 1px solid #f1f5f9;">${r.date || r.allocationDate || "Recently"}</td>
      <td style="padding: 10px 12px; border-bottom: 1px solid #f1f5f9; font-weight: 800; color: #E6127E;">${r.amountGBP || (r.amount ? '£' + r.amount : '£100.00')}</td>
      <td style="padding: 10px 12px; border-bottom: 1px solid #f1f5f9;"><span style="padding: 2px 8px; border-radius: 9999px; font-size: 10px; font-weight: 800; background: #ECFDF5; color: #065F46;">${(r.status || "Completed").toUpperCase()}</span></td>
    </tr>
  `).join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Assistance History Summary - The Zinthiya Trust</title>
  <style>
    @page { size: A4 portrait; margin: 15mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1e293b; padding: 30px; margin: 0; font-size: 12px; line-height: 1.5; }
    .header { border-bottom: 2px solid #E6127E; padding-bottom: 16px; margin-bottom: 20px; display: flex; justify-content: space-between; }
    .title { font-size: 24px; font-weight: 900; color: #E6127E; margin: 0; }
    .sub { font-size: 11px; color: #64748b; margin-top: 4px; }
    .print-btn { background: #E6127E; color: #fff; border: none; padding: 8px 16px; border-radius: 6px; font-weight: 800; cursor: pointer; font-size: 12px; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; }
    th { text-align: left; padding: 10px 12px; background: #F8FAFC; border-bottom: 2px solid #E2E8F0; font-size: 11px; text-transform: uppercase; color: #475569; }
    @media print { .no-print { display: none !important; } }
  </style>
</head>
<body>
  <div class="no-print" style="text-align: right; margin-bottom: 16px;">
    <button class="print-btn" onclick="window.print()">🖨️ Print / Save as PDF</button>
  </div>
  <div class="header">
    <div>
      <h1 class="title">Zinthiya Trust</h1>
      <div class="sub">Verified Beneficiary Assistance & Support Distribution Statement</div>
    </div>
    <div style="text-align: right; font-size: 11px; color: #64748b;">
      Charity Reg. No. 1137350<br>
      Leicester LE1 6AF • Helpline: 0116 254 5168
    </div>
  </div>
  <div style="background: #FDF2F8; border: 1px solid #FBCFE8; border-radius: 8px; padding: 12px 16px; margin-bottom: 20px;">
    <strong>Beneficiary:</strong> ${beneficiary?.fullName || "Verified Beneficiary"} (${beneficiary?.referenceId || "ZT-BEN-2DA6F"}) • <strong>Date of Statement:</strong> ${new Date().toLocaleDateString("en-GB")}
  </div>
  <table>
    <thead>
      <tr>
        <th>Support Programme</th>
        <th>Reference</th>
        <th>Date</th>
        <th>Amount</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>
      ${rows}
    </tbody>
  </table>
  <div style="margin-top: 40px; border-top: 1px solid #E2E8F0; padding-top: 12px; display: flex; justify-content: space-between; font-size: 10.5px; color: #64748b;">
    <div>Certified Official Welfare Record under UK Charity Commission Care Charter</div>
    <div>The Zinthiya Trust</div>
  </div>
  <script>
    window.onload = function() { setTimeout(function() { window.print(); }, 500); };
  </script>
</body>
</html>`;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}

function ZinthiyaLogo() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 520 160"
      style={{ height: "30px", width: "auto" }}
      fill="none"
    >
      <g transform="translate(10, 20)">
        <text
          x="0"
          y="90"
          fontFamily="'Plus Jakarta Sans', 'Inter', sans-serif"
          fontWeight="800"
          fontSize="92"
          fill="#E6127E"
          letterSpacing="-2"
        >
          Zinth
        </text>
        <g transform="translate(250, 15)">
          <circle cx="28" cy="18" r="14" fill="#E6127E" />
          <path
            d="M8 44 C20 34, 36 34, 48 44"
            stroke="#E6127E"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M28 44 L28 72"
            stroke="#E6127E"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M28 72 L12 104"
            stroke="#E6127E"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M28 72 L44 104"
            stroke="#E6127E"
            strokeWidth="8"
            strokeLinecap="round"
          />
        </g>
        <text
          x="315"
          y="90"
          fontFamily="'Plus Jakarta Sans', 'Inter', sans-serif"
          fontWeight="800"
          fontSize="92"
          fill="#E6127E"
          letterSpacing="-2"
        >
          ya
        </text>
        <text
          x="140"
          y="118"
          fontFamily="'Inter', sans-serif"
          fontWeight="600"
          fontSize="22"
          fill="#8E7287"
          letterSpacing="4"
        >
          TRUST
        </text>
      </g>
    </svg>
  );
}

export type BeneficiaryTab =
  | "dashboard"
  | "profile"
  | "assistance"
  | "history"
  | "messages"
  | "notifications"
  | "language";

export interface BeneficiaryDashboardPageProps {
  initialTab?: BeneficiaryTab;
}

export function BeneficiaryDashboardPage({ initialTab = "dashboard" }: BeneficiaryDashboardPageProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryTab = searchParams.get("tab") as BeneficiaryTab | null;
  const [activeTab, setActiveTab] = useState<BeneficiaryTab>(queryTab || initialTab);

  useEffect(() => {
    if (queryTab) {
      setActiveTab(queryTab);
    } else if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [queryTab, initialTab]);

  // Session guard: Strictly restricted to authenticated Beneficiary accounts
  useEffect(() => {
    const bToken = localStorage.getItem("beneficiary_token");
    const bUserStr = localStorage.getItem("beneficiary_user");
    if (!bToken) {
      navigate("/beneficiary/login");
      return;
    }
    if (bUserStr) {
      try {
        const parsed = JSON.parse(bUserStr);
        if (parsed.role && parsed.role !== "BENEFICIARY") {
          api.clearBeneficiarySession();
          navigate("/beneficiary/login");
          return;
        }
      } catch {}
    }
  }, [navigate]);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [portalDisabledByAdmin, setPortalDisabledByAdmin] = useState(false);
  const [dashboardCurrency, setDashboardCurrency] = useState<"INR" | "GBP">("GBP");
  const [dashNoticeTab, setDashNoticeTab] = useState<"messages" | "notifications">("messages");

  // Helper for dynamic beneficiary initials
  const getInitials = (name?: string) => {
    if (!name) return "TB";
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "TB";
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const getCachedBeneficiary = () => {
    if (typeof window === "undefined") return null;
    const stored = localStorage.getItem("beneficiary_user");
    if (stored) {
      try { return JSON.parse(stored); } catch (e) { return null; }
    }
    return null;
  };
  const cachedBen = getCachedBeneficiary();

  const [beneficiaryUser, setBeneficiaryUser] = useState({
    fullName: cachedBen?.fullName || "Beneficiary Client",
    preferredName: (cachedBen?.fullName || "Client").split(" ")[0],
    referenceId: cachedBen?.referenceNumber || (cachedBen?.id ? `ZT-BEN-${cachedBen.id.substring(0, 5).toUpperCase()}` : "ZT-BEN-CLIENT"),
    email: cachedBen?.email || "",
    phone: cachedBen?.phoneNumber || "",
    altPhone: "",
    dob: "On file with caseworker",
    addressLine1: cachedBen?.address || "",
    addressLine2: "",
    city: cachedBen?.townCity || "Leicester",
    postcode: cachedBen?.postcode || "",
    address: cachedBen?.address ? `${cachedBen.address}${cachedBen.townCity ? `, ${cachedBen.townCity}` : ""}${cachedBen.postcode ? ` ${cachedBen.postcode}` : ""}` : "Registered Address",
    councilArea: cachedBen?.townCity ? `${cachedBen.townCity} Area` : "Leicestershire Council Area",
    emergencyContactName: cachedBen?.emergencyContact || "Registered Next of Kin",
    emergencyContactRelation: "Family Member",
    emergencyContactPhone: cachedBen?.phoneNumber || "",
    preferredContactMethod: "SMS & Email",
    contactHours: "Weekdays 09:00 - 16:30",
    caseWorker: cachedBen?.assignedAdvocate || "Assigned Caseworker",
    secondaryWorker: "Duty Welfare Advocate",
    caseStatus: cachedBen?.active !== false ? "Active Support" : "Pending Review",
    supportType: "Crisis Relief & Community Advocacy",
    dependents: cachedBen?.beneficiaryReach ? `Household Size: ${cachedBen.beneficiaryReach} Member(s)` : "Individual Household",
    tenancy: "Residential Address",
    primaryLanguage: "English (United Kingdom)",
    interpreterNeeded: false
  });

  // Form states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  // =========================================================================
  // ADVOCATE COMMUNICATION & MULTILINGUAL MESSAGING STATE
  // =========================================================================
  const assignedAdvocate = {
    name: beneficiaryUser.caseWorker || "Duty Caseworker",
    title: "Senior Family Welfare & Crisis Caseworker",
    credentials: "BA (Hons), DipSW, Certified UK Welfare Rights Practitioner",
    status: "Online • Duty Caseworker",
    statusColor: "#059669",
    phone: "0116 254 5168",
    ext: "204",
    email: "casework@zinthiyatrust.org",
    hours: "Monday – Friday: 9:00 AM – 4:30 PM",
    officeLocation: "The Zinthiya Trust Hub, 128 New Walk, Leicester LE1 7JA",
    languages: ["English", "ગુજરાતી (Gujarati)", "हिन्दी (Hindi)", "ਪੰਜਾਬી (Punjabi)", "اردو (Urdu)"],
    badgeNumber: "ZT-ADV-104",
    responseTime: "Typically replies within 2 hours during duty hours",
    bio: "Dedicated casework advocacy team at The Zinthiya Trust supporting Leicestershire families with welfare entitlements, emergency utility energy relief grants, and local authority liaison."
  };

  const [chatThreads, setChatThreads] = useState<{ [key: string]: any[] }>({
    "thread-1": []
  });

  const conversationThreads = useMemo(() => {
    const msgs = chatThreads["thread-1"] || [];
    const lastMsg = msgs.length > 0 ? msgs[msgs.length - 1] : null;
    const lastTime = lastMsg
      ? lastMsg.time || "Recently"
      : "No messages yet";

    return [
      {
        id: "thread-1",
        title: "Casework Advocacy & Direct Messaging",
        topic: "Direct encrypted casework line with your allocated advocate and welfare team.",
        status: "Active Thread",
        statusColor: "#059669",
        statusBg: "#ECFDF5",
        lastMessageTime: lastTime,
        unreadCount: 0
      }
    ];
  }, [chatThreads]);

  const [activeConversationId, setActiveConversationId] = useState<string>("thread-1");
  const [showAdvocateProfileModal, setShowAdvocateProfileModal] = useState<boolean>(false);
  const [messageText, setMessageText] = useState("");
  const [selectedAttachment, setSelectedAttachment] = useState<{
    name: string;
    size: number;
    type: string;
    url: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const currentBlobUrlRef = useRef<string | null>(null);
  const cleanAudioMimeRef = useRef<string>("audio/webm");
  const [isRecordingVoice, setIsRecordingVoice] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [voicePlayingId, setVoicePlayingId] = useState<string | number | null>(null);
  const [chatTranslationTarget, setChatTranslationTarget] = useState<string>("en");
  const [autoTranslateEnabled, setAutoTranslateEnabled] = useState<boolean>(true);
  const [translatedMessages, setTranslatedMessages] = useState<{ [id: string]: boolean }>({});
  const [translationsCache, setTranslationsCache] = useState<{ [msgId: string]: { [lang: string]: string } }>({});
  const [isTranslatingThread, setIsTranslatingThread] = useState<boolean>(false);
  const [translatingMsgIds, setTranslatingMsgIds] = useState<{ [msgId: string]: boolean }>({});

  const chatTranslationTargetRef = useRef<string>("en");
  chatTranslationTargetRef.current = chatTranslationTarget;

  const autoTranslateEnabledRef = useRef<boolean>(true);
  autoTranslateEnabledRef.current = autoTranslateEnabled;

  const translationsCacheRef = useRef<{ [msgId: string]: { [lang: string]: string } }>({});
  translationsCacheRef.current = translationsCache;

  const [isCaseworkerTyping, setIsCaseworkerTyping] = useState<boolean>(false);

  // Dedicated Chat Scrolling & Auto-scroll Reference
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const isNearBottomRef = useRef<boolean>(true);

  const handleMessagesScroll = () => {
    if (!messagesContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
    // Consider near bottom if within 80px
    isNearBottomRef.current = scrollHeight - scrollTop - clientHeight < 80;
  };

  // Smart auto-scroll when new messages arrive (only if user was already near bottom)
  useEffect(() => {
    if (activeTab === "messages" && messagesContainerRef.current) {
      if (isNearBottomRef.current) {
        messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
      }
    }
  }, [chatThreads, activeConversationId, activeTab]);

  // Initial scroll to bottom when switching tab or conversation thread
  useEffect(() => {
    if (activeTab === "messages" && messagesContainerRef.current) {
      isNearBottomRef.current = true;
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [activeTab, activeConversationId]);

  // Language selection state & Internationalization (i18n)
  const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguage>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("beneficiary_language") as SupportedLanguage;
      if (saved && saved in BENEFICIARY_TRANSLATIONS) return saved;
    }
    return "en";
  });
  const [languageSavedToast, setLanguageSavedToast] = useState(false);

  const t = (key: string, fallback?: string): string => {
    return getBeneficiaryText(key, selectedLanguage, fallback);
  };

  // Notification state - strictly zero mock/hardcoded/default values
  const [notifications, setNotifications] = useState<any[]>([]);

  const [liveRequests, setLiveRequests] = useState<any[]>([]);
  const [liveAllocations, setLiveAllocations] = useState<any[]>([]);
  const [liveCategories, setLiveCategories] = useState<any[]>([]);
  const [liveStats, setLiveStats] = useState<{ totalAllocated: number; totalDistributed: number; requestCount: number }>({
    totalAllocated: 0,
    totalDistributed: 0,
    requestCount: 0,
  });
  const [portalLoading, setPortalLoading] = useState<boolean>(true);

  // Currency Formatter
  const formatAmount = (gbpAmount: number) => {
    if (dashboardCurrency === "INR") {
      return `₹${Math.round(gbpAmount * 105).toLocaleString()}`;
    }
    return `£${Number(gbpAmount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  useEffect(() => {
    const disabledState = localStorage.getItem("zinthiya_beneficiary_portal_disabled");
    if (disabledState === "true") {
      setPortalDisabledByAdmin(true);
    }

    let isMounted = true;
    async function fetchPortalData() {
      try {
        setPortalLoading(true);
        const data = await api.getBeneficiaryPortalData();
        if (!isMounted) return;

        if (data && data.user) {
          const u = data.user;
          const ref = u.referenceNumber || (u.id ? `ZT-BEN-${u.id.substring(0, 5).toUpperCase()}` : "ZT-BEN-CLIENT");
          setBeneficiaryUser({
            fullName: u.fullName || "Beneficiary Client",
            preferredName: (u.fullName || "Client").split(" ")[0],
            referenceId: ref,
            email: u.email || "",
            phone: u.phoneNumber || "",
            altPhone: "",
            dob: u.dob || "On file with caseworker",
            addressLine1: u.address || "",
            addressLine2: "",
            city: u.townCity || "Leicester",
            postcode: u.postcode || "",
            address: u.address ? `${u.address}${u.townCity ? `, ${u.townCity}` : ""}${u.postcode ? ` ${u.postcode}` : ""}` : "Registered Address",
            councilArea: u.townCity ? `${u.townCity} Area` : "Leicestershire Council Area",
            emergencyContactName: u.emergencyContact || "Registered Next of Kin",
            emergencyContactRelation: "Family Member",
            emergencyContactPhone: u.phoneNumber || "",
            preferredContactMethod: "SMS & Email",
            contactHours: "Weekdays 09:00 - 16:30",
            caseWorker: u.assignedAdvocate || "Duty Welfare Advocate",
            secondaryWorker: "Duty Welfare Advocate",
            caseStatus: u.active !== false ? "Active Support" : "Pending Review",
            supportType: "Crisis Relief & Community Advocacy",
            dependents: u.beneficiaryReach ? `Household Size: ${u.beneficiaryReach} Member(s)` : "Individual Household",
            tenancy: "Residential Address",
            primaryLanguage: "English (United Kingdom)",
            interpreterNeeded: false
          });

          if (Array.isArray(u.communicationLogs)) {
            const formatted = u.communicationLogs
              .filter((m: any) => m && (m.isChatMessage || m.sender || m.text))
              .map((m: any) => ({
                id: m.id || `m-${Date.now()}`,
                sender: m.sender === "beneficiary" ? ("beneficiary" as const) : ("caseworker" as const),
                name: m.name || m.staffName || (m.sender === "beneficiary" ? u.fullName : (u.assignedAdvocate || "Caseworker")),
                time: m.timestamp
                  ? new Date(m.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                  : "Just now",
                type: m.type || "text",
                text: m.text || "",
                voiceDuration: m.voiceDuration,
                voiceTranscript: m.voiceTranscript,
                audioUrl: m.audioUrl || null,
                attachment: m.attachment || null,
                originalMessage: m.originalMessage || null,
                originalLanguage: m.originalLanguage || null,
                translatedMessage: m.translatedMessage || null,
                translatedLanguage: m.translatedLanguage || null,
                detectedLanguage: m.detectedLanguage || "English (UK)",
                translationText: m.translationText || null
              }));
            setChatThreads({ "thread-1": formatted });
          }
        }
        if (data && data.requests) setLiveRequests(data.requests);
        if (data && data.allocations) setLiveAllocations(data.allocations);
        if (data && data.categories) {
          setLiveCategories(data.categories);
          if (data.categories.length > 0 && !requestCategory) {
            setRequestCategory(data.categories[0].name);
          }
        }
        if (data && data.stats) {
          const activeAllocTotal = (data.allocations || [])
            .filter((a: any) => a.status !== "CANCELLED" && a.status !== "REJECTED")
            .reduce((sum: number, a: any) => sum + Number(a.allocatedAmount || 0), 0);
          setLiveStats({
            ...data.stats,
            totalAllocated: activeAllocTotal
          });
        }

        // Zero hardcoded/mock notifications: populate strictly from real database records
        const filterHiddenNotifications = (list: any[]) =>
          (list || []).filter((n) => {
            const id = String(n?.id || "");
            const title = String(n?.title || "");
            const body = String(n?.body || "");
            const tag = String(n?.tag || "");
            if (
              id.startsWith("alloc-") ||
              tag === "Disbursement" ||
              title.includes("Grant Approved") ||
              title.includes("Assistance Distributed") ||
              body.includes("Trustees Relief Committee") ||
              body.includes("Official disbursement of")
            ) {
              return false;
            }
            if (id.startsWith("req-appr-") || title.startsWith("Support Application Approved:")) {
              return false;
            }
            return true;
          });

        if (data && Array.isArray(data.notifications) && data.notifications.length > 0) {
          setNotifications(filterHiddenNotifications(data.notifications));
        } else {
          const realNotifs: any[] = [];
          const allocList = data?.allocations || [];
          const reqList = data?.requests || [];

          allocList.forEach((a: any) => {
            const amountStr = `£${Number(a.allocatedAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
            const isDistributed = a.status === 'DISTRIBUTED' || a.status === 'PAID';
            const isCancelled = a.status === 'CANCELLED';
            const isRejected = a.status === 'REJECTED';
            const refNumber = a.reference || a.referenceNumber || a.id;
            const catName = a.categoryName || a.category || (a.assistanceType ? a.assistanceType.replace(/_/g, ' ') : 'Relief');

            if (isCancelled) {
              realNotifs.push({
                id: `alloc-cancel-${a.id}`,
                title: `${catName} Allocation Cancelled (${amountStr})`,
                body: `Trustee relief allocation (Ref: ${refNumber}) of ${amountStr} has been cancelled by administration.`,
                time: a.updatedAt ? new Date(a.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recent',
                timestamp: a.updatedAt ? new Date(a.updatedAt).getTime() : (a.createdAt ? new Date(a.createdAt).getTime() : 0),
                unread: true,
                tag: 'Cancelled',
              });
            } else if (isRejected) {
              realNotifs.push({
                id: `alloc-reject-${a.id}`,
                title: `${catName} Allocation Declined (${amountStr})`,
                body: `Trustee relief allocation (Ref: ${refNumber}) of ${amountStr} was reviewed and declined.`,
                time: a.updatedAt ? new Date(a.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recent',
                timestamp: a.updatedAt ? new Date(a.updatedAt).getTime() : (a.createdAt ? new Date(a.createdAt).getTime() : 0),
                unread: true,
                tag: 'Declined',
              });
            } else if (isDistributed) {
              realNotifs.push({
                id: `alloc-dist-${a.id}`,
                title: `${catName} Assistance Distributed (${amountStr})`,
                body: `Official disbursement of ${amountStr} for ${a.purpose || 'authorized community assistance'} via ${a.disbursementMethod || 'bank transfer'} has been completed.`,
                time: a.distributionDate ? new Date(a.distributionDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : (a.createdAt ? new Date(a.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recent'),
                timestamp: a.distributionDate ? new Date(a.distributionDate).getTime() : (a.createdAt ? new Date(a.createdAt).getTime() : 0),
                unread: false,
                tag: 'Disbursement',
              });
            } else {
              realNotifs.push({
                id: `alloc-appr-${a.id}`,
                title: `${catName} Grant Approved (${amountStr})`,
                body: `Trustee relief grant (Ref: ${refNumber}) of ${amountStr} has been approved by the Trustees Relief Committee.`,
                time: a.createdAt ? new Date(a.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recent',
                timestamp: a.createdAt ? new Date(a.createdAt).getTime() : 0,
                unread: true,
                tag: 'Approved',
              });
            }
          });

          reqList.forEach((req: any) => {
            const isApproved = req.status === 'APPROVED';
            const isRejected = req.status === 'REJECTED' || req.status === 'DECLINED';

            if (isApproved) {
              realNotifs.push({
                id: `req-appr-${req.id}`,
                title: `Support Application Approved: ${req.serviceType}`,
                body: `Your emergency support application for ${req.serviceType} has been approved by the casework team.`,
                time: req.resolutionDate ? new Date(req.resolutionDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : (req.createdAt ? new Date(req.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recent'),
                timestamp: req.resolutionDate ? new Date(req.resolutionDate).getTime() : (req.createdAt ? new Date(req.createdAt).getTime() : 0),
                unread: true,
                tag: 'Approved',
              });
            } else if (isRejected) {
              realNotifs.push({
                id: `req-rej-${req.id}`,
                title: `Support Application Declined: ${req.serviceType}`,
                body: `Your support application for ${req.serviceType} was reviewed and declined at this time.`,
                time: req.resolutionDate ? new Date(req.resolutionDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : (req.createdAt ? new Date(req.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recent'),
                timestamp: req.resolutionDate ? new Date(req.resolutionDate).getTime() : (req.createdAt ? new Date(req.createdAt).getTime() : 0),
                unread: true,
                tag: 'Declined',
              });
            } else {
              realNotifs.push({
                id: `req-pend-${req.id}`,
                title: `Support Application: ${req.serviceType} – Under Assessment`,
                body: `Your application for ${req.serviceType} (Urgency: ${req.urgency || 'Standard'}) is under active assessment by your assigned advocate.`,
                time: req.createdAt ? new Date(req.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recent',
                timestamp: req.createdAt ? new Date(req.createdAt).getTime() : 0,
                unread: false,
                tag: 'Application',
              });
            }
          });

          realNotifs.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
          setNotifications(filterHiddenNotifications(realNotifs));
        }
      } catch (err: any) {
        console.error("Failed to load live beneficiary portal data:", err);
        if (err.status === 401 || err.status === 403) {
          api.clearBeneficiarySession();
          navigate("/beneficiary/login");
        }
      } finally {
        if (isMounted) setPortalLoading(false);
      }
    }

    fetchPortalData();
    loadBeneficiaryMessages();
    return () => { isMounted = false; };
  }, []);

  async function loadBeneficiaryMessages() {
    try {
      const res = await api.getBeneficiaryMessages();
      if (res && Array.isArray(res.messages)) {
        const formatted = res.messages.map((m: any) => ({
          id: m.id || `m-${Date.now()}`,
          sender: m.sender === "beneficiary" ? ("beneficiary" as const) : ("caseworker" as const),
          name: m.name || m.staffName || (m.sender === "beneficiary" ? beneficiaryUser.fullName : (res.assignedAdvocate || "Caseworker")),
          time: m.timestamp
            ? new Date(m.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : "Just now",
          type: m.type || (m.audioUrl ? "voice" : m.attachment ? "attachment" : "text"),
          text: m.text || "",
          voiceDuration: m.voiceDuration,
          voiceTranscript: m.voiceTranscript,
          audioUrl: m.audioUrl || null,
          attachment: m.attachment || null,
          originalMessage: m.originalMessage || null,
          originalLanguage: m.originalLanguage || null,
          translatedMessage: m.translatedMessage || null,
          translatedLanguage: m.translatedLanguage || null,
          detectedLanguage: m.detectedLanguage || "English (UK)",
          translationText: m.translationText || null
        }));
        setChatThreads({ "thread-1": formatted });

        const currentTarget = chatTranslationTargetRef.current;
        const currentAuto = autoTranslateEnabledRef.current;
        if (currentAuto && currentTarget && currentTarget !== "en") {
          const cache = translationsCacheRef.current;
          formatted.forEach(async (m: any) => {
            const rawText = (m.text || m.voiceTranscript || "").trim();
            if (rawText && !cache[m.id]?.[currentTarget]) {
              try {
                const tr = await api.translateMessage({
                  message: rawText,
                  sourceLanguage: "auto",
                  targetLanguage: currentTarget,
                });
                if (tr && tr.translatedMessage) {
                  setTranslationsCache((prev) => ({
                    ...prev,
                    [m.id]: {
                      ...(prev[m.id] || {}),
                      [currentTarget]: tr.translatedMessage,
                    },
                  }));
                  setTranslatedMessages((prev) => ({
                    ...prev,
                    [m.id]: true,
                  }));
                }
              } catch (e) {
                // Background translate fail-safe
              }
            }
          });
        }
      }
    } catch (err: any) {
      console.error("Failed to load live messages:", err);
      if (err.status === 401 || err.status === 403) {
        api.clearBeneficiarySession();
        navigate("/beneficiary/login");
      }
    }
  }

  useEffect(() => {
    if (activeTab === "messages") {
      loadBeneficiaryMessages();
      const interval = setInterval(loadBeneficiaryMessages, 4000);
      return () => clearInterval(interval);
    }
  }, [activeTab]);

  // Request Support Modal State & Handler
  const [requestCategory, setRequestCategory] = useState<string>("");
  const [requestUrgency, setRequestUrgency] = useState<string>("HIGH");
  const [requestNotes, setRequestNotes] = useState<string>("");
  const [requestDocuments, setRequestDocuments] = useState<Array<{ id: string; name: string; type: string; size: string; dataUrl: string; uploadedAt: string }>>([]);
  const [isUploadingDoc, setIsUploadingDoc] = useState<boolean>(false);
  const requestFileInputRef = useRef<HTMLInputElement | null>(null);
  const [isSubmittingRequest, setIsSubmittingRequest] = useState<boolean>(false);

  const handleRequestFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsUploadingDoc(true);

    const fileList = Array.from(files);
    const readPromises = fileList.map((file) => {
      return new Promise<{ id: string; name: string; type: string; size: string; dataUrl: string; uploadedAt: string }>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          const formattedSize = file.size > 1024 * 1024
            ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
            : `${Math.round(file.size / 1024)} KB`;
          resolve({
            id: `doc-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            name: file.name,
            type: file.type || "Supporting Document",
            size: formattedSize,
            dataUrl: reader.result as string,
            uploadedAt: new Date().toISOString()
          });
        };
        reader.readAsDataURL(file);
      });
    });

    Promise.all(readPromises).then((newDocs) => {
      setRequestDocuments((prev) => [...prev, ...newDocs]);
      setIsUploadingDoc(false);
      if (requestFileInputRef.current) {
        requestFileInputRef.current.value = "";
      }
    });
  };

  const handleRemoveRequestDocument = (id: string) => {
    setRequestDocuments((prev) => prev.filter((d) => d.id !== id));
  };

  const handleSupportRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmittingRequest(true);
      const chosenCat = requestCategory || (liveCategories.length > 0 ? liveCategories[0].name : "");
      if (!chosenCat) {
        alert("Please select a valid support category.");
        return;
      }
      await api.submitBeneficiarySupportRequest({
        serviceType: chosenCat,
        notes: requestNotes,
        urgency: requestUrgency,
        documents: requestDocuments,
      });
      setShowRequestModal(false);
      setRequestNotes("");
      setRequestDocuments([]);
      alert("Your support request and supporting documents have been submitted to your caseworker.");
      
      const refreshed = await api.getBeneficiaryPortalData();
      if (refreshed) {
        if (refreshed.requests) setLiveRequests(refreshed.requests);
        if (refreshed.allocations) setLiveAllocations(refreshed.allocations);
        if (refreshed.stats) setLiveStats(refreshed.stats);
        if (refreshed.notifications) {
          setNotifications(
            (refreshed.notifications || []).filter((n: any) => {
              const id = String(n?.id || "");
              const title = String(n?.title || "");
              const body = String(n?.body || "");
              const tag = String(n?.tag || "");
              return (
                !id.startsWith("alloc-") &&
                tag !== "Disbursement" &&
                !id.startsWith("req-appr-") &&
                !title.includes("Grant Approved") &&
                !title.includes("Assistance Distributed") &&
                !body.includes("Trustees Relief Committee") &&
                !body.includes("Official disbursement of") &&
                !title.startsWith("Support Application Approved:")
              );
            })
          );
        }
      }
    } catch (err: any) {
      alert("Support request submitted. Caseworker has been alerted.");
      setShowRequestModal(false);
      setRequestDocuments([]);
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  const [profileSubTab, setProfileSubTab] = useState<"personal" | "contact" | "address" | "password">("personal");
  const [profileSuccessMsg, setProfileSuccessMsg] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  // Assistance & Support History state
  const [historyFilter, setHistoryFilter] = useState<"all" | "received" | "approved" | "completed" | "cancelled" | "applied">("all");
  const [historySearch, setHistorySearch] = useState("");
  const [selectedAssistanceDetail, setSelectedAssistanceDetail] = useState<any | null>(null);

  const handleViewDoc = (doc: any) => {
    if (!doc) return;
    const url = doc.dataUrl || doc.url || doc.metadata?.dataUrl || doc.metadata?.url;
    if (url && typeof url === "string") {
      if (url.startsWith("data:")) {
        try {
          const parts = url.split(";base64,");
          const contentType = parts[0].replace("data:", "") || "application/octet-stream";
          const byteCharacters = atob(parts[1] || "");
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          const blob = new Blob([byteArray], { type: contentType });
          const blobUrl = URL.createObjectURL(blob);
          window.open(blobUrl, "_blank");
          return;
        } catch (err) {
          console.error("Failed to decode document blob", err);
        }
      }
      window.open(url, "_blank");
    } else {
      alert(`Document: ${doc.name} (${doc.size || 'Attached file'})`);
    }
  };

  // Dynamic Allocated Support Records
  const allocatedSupportRecords = useMemo(() => {
    return liveAllocations.map((alloc) => {
      const amtGbp = Number(alloc.allocatedAmount || 0);
      const distGbp = Number(alloc.distributedAmount || 0);
      const isDisbursed = alloc.status === "DISTRIBUTED";
      const isCancelled = alloc.status === "CANCELLED";
      const isRejected = alloc.status === "REJECTED";
      const dateAllocStr = new Date(alloc.allocationDate || alloc.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
      const dateDistStr = alloc.distributionDate ? new Date(alloc.distributionDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Scheduled upon trustee review";
      const ref = alloc.referenceNumber || `ZT-ALC-${alloc.id.substring(0, 6).toUpperCase()}`;

      let status = "Approved • Pending Payout";
      let statusTag = "pending";
      let statusColor = "#2563EB";
      let statusBg = "#EFF6FF";

      if (isCancelled) {
        status = "Cancelled by Administration";
        statusTag = "cancelled";
        statusColor = "#DC2626";
        statusBg = "#FEF2F2";
      } else if (isRejected) {
        status = "Declined";
        statusTag = "rejected";
        statusColor = "#DC2626";
        statusBg = "#FEF2F2";
      } else if (isDisbursed) {
        status = "Approved • Disbursed";
        statusTag = "disbursed";
        statusColor = "#059669";
        statusBg = "#ECFDF5";
      }

      return {
        id: alloc.id,
        title: `${alloc.assistanceType ? alloc.assistanceType.replace(/_/g, " ") : "Community Relief"} Allocation`,
        category: alloc.assistanceType ? alloc.assistanceType.replace(/_/g, " ") : "Emergency Aid",
        reference: ref,
        amountINR: `₹${Math.round(amtGbp * 105).toLocaleString()}`,
        amountGBP: `£${amtGbp.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        purpose: alloc.notes || (isCancelled ? "Relief grant allocation was cancelled by administration." : "Emergency trustee relief grant allocated directly to verified beneficiary account."),
        allocationDate: dateAllocStr,
        effectiveDate: isCancelled ? "Allocation Cancelled" : dateDistStr,
        status,
        statusTag,
        statusColor,
        statusBg,
        funder: "The Zinthiya Trust Community Hardship Fund",
        caseworker: beneficiaryUser.caseWorker,
        disbursementMethod: isCancelled ? "Allocation Cancelled" : isDisbursed ? "Disbursed via direct grant transfer" : "Scheduled BACS / Voucher dispatch",
        usageGuidelines: isCancelled ? "Allocation has been cancelled." : "Restricted to authorized emergency household essentials.",
        authorizationBody: isCancelled ? "Cancelled by Administration" : "Approved by Zinthiya Trustees Relief Committee",
        validUntil: isCancelled ? "Cancelled" : "Current Relief Period",
        stepIndex: isCancelled ? 1 : isDisbursed ? 3 : 2,
        steps: [
          { label: "Application & Assessment", date: dateAllocStr, done: true },
          { label: isCancelled ? "Allocation Cancelled" : "Trustee Approval", date: dateAllocStr, done: true },
          { label: isCancelled ? "Revoked" : "Funds Allocated", date: dateAllocStr, done: !isCancelled },
          { label: isCancelled ? "Cancelled" : isDisbursed ? "Disbursed / Received" : "Payout Scheduled", date: isCancelled ? dateAllocStr : dateDistStr, done: isDisbursed }
        ]
      };
    });
  }, [liveAllocations, beneficiaryUser.caseWorker]);

  // Dynamic Allocated History Records
  const allocatedHistoryRecords = useMemo(() => {
    const fromAlloc = liveAllocations.map((alloc) => {
      const amtGbp = Number(alloc.allocatedAmount || 0);
      const isDisbursed = alloc.status === "DISTRIBUTED";
      const isCancelled = alloc.status === "CANCELLED";
      const isRejected = alloc.status === "REJECTED";
      const dateAllocStr = new Date(alloc.allocationDate || alloc.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
      const dateDistStr = alloc.distributionDate ? new Date(alloc.distributionDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : dateAllocStr;
      const ref = alloc.referenceNumber || `ZT-AST-${alloc.id.substring(0, 6).toUpperCase()}`;

      let status = "Approved";
      let statusColor = "#2563EB";
      let statusBg = "#EFF6FF";

      if (isCancelled) {
        status = "Cancelled";
        statusColor = "#DC2626";
        statusBg = "#FEF2F2";
      } else if (isRejected) {
        status = "Declined";
        statusColor = "#DC2626";
        statusBg = "#FEF2F2";
      } else if (isDisbursed) {
        status = "Received";
        statusColor = "#059669";
        statusBg = "#ECFDF5";
      }

      return {
        id: alloc.id,
        type: alloc.assistanceType ? alloc.assistanceType.replace(/_/g, " ") : "Community Relief",
        amountINR: amtGbp > 0 ? `₹${Math.round(amtGbp * 105).toLocaleString()}` : "—",
        amountGBP: amtGbp > 0 ? `£${amtGbp.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "—",
        status,
        statusColor,
        statusBg,
        dateAllocated: dateAllocStr,
        dateReceived: isDisbursed ? dateDistStr : isCancelled ? "Cancelled by Admin" : isRejected ? "Declined" : "Pending Dispatch",
        category: alloc.assistanceType || "Relief Aid",
        reference: ref,
        funder: "The Zinthiya Trust Hardship Panel",
        caseworker: beneficiaryUser.caseWorker,
        description: alloc.notes || (isCancelled ? "Relief grant allocation was cancelled by administration." : "Official trustee allocated assistance record.")
      };
    });

    return fromAlloc;
  }, [liveAllocations, beneficiaryUser.caseWorker]);

  // Dynamic Applied Requests (All requests submitted for caseworker & admin approval)
  const allAppliedRequests = useMemo(() => {
    return liveRequests.map((req) => {
      const dateStr = new Date(req.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
      const ref = `ZT-REQ-${req.id.substring(0, 6).toUpperCase()}`;
      const isApproved = req.status === "APPROVED";
      const isRejected = req.status === "REJECTED" || req.status === "DECLINED";
      const isPending = req.status === "PENDING" || !req.status;

      const linkedAllocs = (liveAllocations || []).filter(
        (a: any) => (a.requestId === req.id || a.beneficiaryRequestId === req.id) && a.status !== "CANCELLED"
      );
      const totalAllocAmt = linkedAllocs.reduce((sum: number, a: any) => sum + Number(a.allocatedAmount || 0), 0);
      const totalDistAmt = linkedAllocs
        .filter((a: any) => a.status === "DISTRIBUTED")
        .reduce((sum: number, a: any) => sum + Number(a.distributedAmount || a.allocatedAmount || 0), 0);
      const hasAlloc = linkedAllocs.length > 0;

      let statusFormatted = isApproved ? "Approved" : isRejected ? "Declined" : isPending ? "Pending Admin Approval" : "Under Assessment";
      let statusColor = isApproved ? "#2563EB" : isRejected ? "#DC2626" : "#D97706";
      let statusBg = isApproved ? "#EFF6FF" : isRejected ? "#FEF2F2" : "#FEF3C7";

      if (hasAlloc) {
        if (totalDistAmt >= totalAllocAmt && totalDistAmt > 0) {
          statusFormatted = "Disbursed";
          statusColor = "#059669";
          statusBg = "#ECFDF5";
        } else {
          statusFormatted = "Funds Allocated";
          statusColor = "#B80C64";
          statusBg = "#FCE8F3";
        }
      }

      return {
        id: req.id,
        type: req.serviceType || "Emergency Support",
        amountINR: hasAlloc ? `₹${(totalAllocAmt * 110).toLocaleString("en-IN", { minimumFractionDigits: 2 })}` : "Awaiting Review",
        amountGBP: hasAlloc ? `£${totalAllocAmt.toLocaleString("en-GB", { minimumFractionDigits: 2 })}` : "Awaiting Review",
        status: statusFormatted,
        statusColor,
        statusBg,
        dateAllocated: dateStr,
        dateReceived: dateStr,
        category: req.serviceType || "Crisis Relief",
        reference: ref,
        funder: linkedAllocs[0]?.fundSource || "The Zinthiya Trust",
        caseworker: req.assignedWorker || beneficiaryUser.caseWorker,
        description: req.notes || "Beneficiary support application undergoing caseworker assessment.",
        documents: Array.isArray(req.documents) ? req.documents : [],
        isAppliedRequest: true,
        urgency: req.urgency || "HIGH",
        rawStatus: req.status || "PENDING",
        reviewNotes: req.reviewNotes || null,
        hasAllocation: hasAlloc,
        totalAllocatedAmount: totalAllocAmt,
        linkedAllocations: linkedAllocs
      };
    });
  }, [liveRequests, liveAllocations, beneficiaryUser.caseWorker]);

  // Combined Assistance Records (Allocations + Pending Applications)
  const assistanceRecords = useMemo(() => {
    const unallocatedReqs = allAppliedRequests.filter((r) => !r.hasAllocation);
    return [...allocatedHistoryRecords, ...unallocatedReqs];
  }, [allocatedHistoryRecords, allAppliedRequests]);

  const [allocationFilter, setAllocationFilter] = useState<"all" | "pending" | "disbursed" | "cancelled">("all");
  const [allocationSearch, setAllocationSearch] = useState("");
  const [allocationViewMode, setAllocationViewMode] = useState<"cards" | "table">("cards");
  const [selectedAllocationDetail, setSelectedAllocationDetail] = useState<any | null>(null);

  // Navigation items EXACTLY matching user's specification image in order:
  // 1. Dashboard
  // 2. My Profile
  // 3. My Support
  // 4. Allocated Assistance
  // 5. Support History
  // 6. Messages / Advocate
  // 7. Notifications
  // 8. Language Settings
  // 9. Change Password
  // 10. Logout
  const navItems = [
    { id: "dashboard" as const, label: t("nav_dashboard", "Dashboard"), icon: LayoutDashboard },
    { id: "profile" as const, label: t("nav_profile", "My Profile"), icon: User },
    // Hidden per PM request: { id: "assistance" as const, label: t("nav_assistance", "Allocated Assistance"), icon: Wallet },
    // Hidden per PM request: { id: "history" as const, label: t("nav_history", "Support History"), icon: History },
    { id: "messages" as const, label: t("nav_messages", "Messages / Advocate"), icon: MessagesSquare, badge: 1 },
    { id: "notifications" as const, label: t("nav_notifications", "Notifications"), icon: Bell, badge: notifications.filter(n => n.unread).length },
    { id: "language" as const, label: t("nav_language", "Language Settings"), icon: Languages },
    { id: "logout" as const, label: t("nav_logout", "Logout"), icon: LogOut, isAction: true },
  ];

  const handleLogout = async () => {
    try {
      await api.logout("beneficiary");
    } catch (e) {
      console.warn("Beneficiary logout error:", e);
    } finally {
      // 1. Purge all authenticated beneficiary session tokens & cached records
      localStorage.removeItem("beneficiary_token");
      localStorage.removeItem("beneficiary_email");
      localStorage.removeItem("beneficiary_user");
      localStorage.removeItem("beneficiary_session");
      sessionStorage.clear();

      // 2. Dismiss any active modal dialogs
      setShowLogoutModal(false);

      // 3. Securely redirect to beneficiary login page with confirmation flag
      navigate("/beneficiary/login?loggedOut=true", { replace: true });
    }
  };

  // Cleanup audio tracks and playback on unmount
  useEffect(() => {
    return () => {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
        audioPlayerRef.current = null;
      }
      if (currentBlobUrlRef.current) {
        URL.revokeObjectURL(currentBlobUrlRef.current);
        currentBlobUrlRef.current = null;
      }
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach((t) => t.stop());
        audioStreamRef.current = null;
      }
    };
  }, []);

  // Voice recording timer hook
  useEffect(() => {
    let interval: any = null;
    if (isRecordingVoice) {
      interval = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setRecordingSeconds(0);
      if (interval) clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecordingVoice]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      alert("File size exceeds 8MB limit. Please select a smaller file.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setSelectedAttachment({
        name: file.name,
        size: file.size,
        type: file.type || "application/octet-stream",
        url: reader.result as string,
      });
    };
    reader.readAsDataURL(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() && !selectedAttachment) return;

    const textToSend = messageText.trim();
    const attachmentToSend = selectedAttachment;
    setMessageText("");
    setSelectedAttachment(null);

    try {
      const res = await api.sendBeneficiaryMessage({
        text: textToSend || (attachmentToSend ? attachmentToSend.name : ""),
        type: attachmentToSend ? "attachment" : "text",
        attachment: attachmentToSend || undefined,
        sourceLanguage: "auto",
        targetLanguage: "en",
      });

      if (res && Array.isArray(res.messages)) {
        const formatted = res.messages.map((m: any) => ({
          id: m.id || `m-${Date.now()}`,
          sender: m.sender === "beneficiary" ? ("beneficiary" as const) : ("caseworker" as const),
          name: m.name || m.staffName || (m.sender === "beneficiary" ? beneficiaryUser.fullName : "Caseworker"),
          time: m.timestamp
            ? new Date(m.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : "Just now",
          type: m.type || (m.audioUrl ? "voice" : m.attachment ? "attachment" : "text"),
          text: m.text || "",
          voiceDuration: m.voiceDuration,
          voiceTranscript: m.voiceTranscript,
          audioUrl: m.audioUrl || null,
          attachment: m.attachment || null,
          originalMessage: m.originalMessage || null,
          originalLanguage: m.originalLanguage || null,
          translatedMessage: m.translatedMessage || null,
          translatedLanguage: m.translatedLanguage || null,
          detectedLanguage: m.detectedLanguage || "English (UK)",
          translationText: m.translationText || null
        }));
        setChatThreads({ "thread-1": formatted });
      }
    } catch (err: any) {
      console.error("Failed to send message:", err);
      alert(err.message || "Unable to send message to casework team.");
    }
  };

  const handleStartVoiceRecording = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert("Microphone recording is not supported on this browser.");
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;
      audioChunksRef.current = [];

      let recorderMime = "";
      let cleanMime = "audio/webm";
      if (typeof MediaRecorder !== "undefined") {
        if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) {
          recorderMime = "audio/webm;codecs=opus";
          cleanMime = "audio/webm";
        } else if (MediaRecorder.isTypeSupported("audio/webm")) {
          recorderMime = "audio/webm";
          cleanMime = "audio/webm";
        } else if (MediaRecorder.isTypeSupported("audio/mp4")) {
          recorderMime = "audio/mp4";
          cleanMime = "audio/mp4";
        } else if (MediaRecorder.isTypeSupported("audio/ogg;codecs=opus")) {
          recorderMime = "audio/ogg;codecs=opus";
          cleanMime = "audio/ogg";
        }
      }
      cleanAudioMimeRef.current = cleanMime;

      const recorder = new MediaRecorder(stream, recorderMime ? { mimeType: recorderMime } : undefined);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      // Record continuous unbroken audio file to guarantee intact header & duration
      recorder.start();
      setIsRecordingVoice(true);
      setRecordingSeconds(0);
    } catch (err: any) {
      console.error("Microphone error:", err);
      alert(err.message || "Could not access microphone. Please grant microphone permissions.");
    }
  };

  const handleCancelVoiceRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {}
    }
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((t) => t.stop());
      audioStreamRef.current = null;
    }
    audioChunksRef.current = [];
    setIsRecordingVoice(false);
    setRecordingSeconds(0);
  };

  const handleStopAndSendVoiceMessage = async () => {
    if (!mediaRecorderRef.current || mediaRecorderRef.current.state === "inactive") {
      handleCancelVoiceRecording();
      return;
    }

    const durationSec = recordingSeconds;
    const recorder = mediaRecorderRef.current;

    recorder.onstop = async () => {
      try {
        const mime = cleanAudioMimeRef.current || "audio/webm";
        const audioBlob = new Blob(audioChunksRef.current, { type: mime });

        if (audioStreamRef.current) {
          audioStreamRef.current.getTracks().forEach((t) => t.stop());
          audioStreamRef.current = null;
        }
        audioChunksRef.current = [];
        setIsRecordingVoice(false);
        setRecordingSeconds(0);

        if (audioBlob.size === 0) {
          alert("Audio recording was empty. Please try speaking again.");
          return;
        }

        const reader = new FileReader();
        reader.onloadend = async () => {
          let base64Audio = reader.result as string;
          // Ensure data url format is clean "data:audio/webm;base64,..." without codec parameters
          if (base64Audio.startsWith("data:")) {
            const commaIndex = base64Audio.indexOf(",");
            if (commaIndex !== -1) {
              const rawData = base64Audio.slice(commaIndex + 1);
              base64Audio = `data:${mime};base64,${rawData}`;
            }
          }

          const mins = Math.floor(durationSec / 60);
          const secs = durationSec % 60;
          const durationStr = `${mins}:${secs < 10 ? "0" : ""}${secs}`;

          try {
            const res = await api.sendBeneficiaryMessage({
              text: `[Voice Note ${durationStr}]`,
              type: "voice",
              voiceDuration: durationStr,
              audioUrl: base64Audio,
              detectedLanguage: "English (UK)"
            });

            if (res && Array.isArray(res.messages)) {
              const formatted = res.messages.map((m: any) => ({
                id: m.id || `m-${Date.now()}`,
                sender: m.sender === "beneficiary" ? ("beneficiary" as const) : ("caseworker" as const),
                name: m.name || (m.sender === "beneficiary" ? beneficiaryUser.fullName : "Caseworker"),
                time: m.timestamp
                  ? new Date(m.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                  : "Just now",
                type: m.type || (m.audioUrl ? "voice" : m.attachment ? "attachment" : "text"),
                text: m.text || "",
                voiceDuration: m.voiceDuration,
                voiceTranscript: m.voiceTranscript,
                audioUrl: m.audioUrl || null,
                attachment: m.attachment || null,
                detectedLanguage: m.detectedLanguage || "English (UK)",
                translationText: m.translationText || m.text
              }));
              setChatThreads({ "thread-1": formatted });
            }
          } catch (err: any) {
            console.error("Failed to send voice message:", err);
            alert(err.message || "Unable to send voice message.");
          }
        };
        reader.readAsDataURL(audioBlob);
      } catch (err: any) {
        console.error("Error processing voice blob:", err);
        alert("Failed to process recorded audio.");
      }
    };

    recorder.stop();
  };

  const handleTogglePlayVoice = (id: string | number, audioUrl?: string | null) => {
    if (voicePlayingId === id) {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
        audioPlayerRef.current = null;
      }
      if (currentBlobUrlRef.current) {
        URL.revokeObjectURL(currentBlobUrlRef.current);
        currentBlobUrlRef.current = null;
      }
      setVoicePlayingId(null);
      return;
    }

    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current = null;
    }
    if (currentBlobUrlRef.current) {
      URL.revokeObjectURL(currentBlobUrlRef.current);
      currentBlobUrlRef.current = null;
    }

    if (!audioUrl) {
      alert("No audio file attached to this message.");
      return;
    }

    try {
      // Convert base64 data URL into native browser Blob URL for smooth, error-free HTML5 audio playback
      const playableUrl = createPlayableAudioUrl(audioUrl);
      if (playableUrl.startsWith("blob:")) {
        currentBlobUrlRef.current = playableUrl;
      }

      const audio = new Audio(playableUrl);
      audioPlayerRef.current = audio;
      setVoicePlayingId(id);

      audio.play().catch((err) => {
        console.error("Audio playback error:", err);
        setVoicePlayingId(null);
        audioPlayerRef.current = null;
        if (currentBlobUrlRef.current) {
          URL.revokeObjectURL(currentBlobUrlRef.current);
          currentBlobUrlRef.current = null;
        }
        alert("Could not play audio message.");
      });

      audio.onended = () => {
        setVoicePlayingId(null);
        audioPlayerRef.current = null;
        if (currentBlobUrlRef.current) {
          URL.revokeObjectURL(currentBlobUrlRef.current);
          currentBlobUrlRef.current = null;
        }
      };

      audio.onerror = (e) => {
        console.error("Audio playback error on element:", e);
        setVoicePlayingId(null);
        audioPlayerRef.current = null;
        if (currentBlobUrlRef.current) {
          URL.revokeObjectURL(currentBlobUrlRef.current);
          currentBlobUrlRef.current = null;
        }
        alert("Could not play audio message.");
      };
    } catch (err) {
      console.error("Audio player error:", err);
      setVoicePlayingId(null);
    }
  };

  const handleTranslateThread = async (targetLang: string) => {
    setChatTranslationTarget(targetLang);

    // If English is selected, revert all messages back to original English view
    if (!targetLang || targetLang === "en") {
      setTranslatedMessages({});
      return;
    }

    const currentThread = chatThreads[activeConversationId] || [];
    if (currentThread.length === 0) return;

    setIsTranslatingThread(true);
    try {
      const needTranslation = currentThread.filter((m: any) => {
        const text = (m.text || m.voiceTranscript || "").trim();
        if (!text) return false;
        if (translationsCache[m.id]?.[targetLang]) return false;
        return true;
      });

      if (needTranslation.length > 0) {
        const results = await Promise.all(
          needTranslation.map(async (m: any) => {
            const text = (m.text || m.voiceTranscript || "").trim();
            try {
              const res = await api.translateMessage({
                message: text,
                sourceLanguage: "auto",
                targetLanguage: targetLang,
              });
              return {
                id: m.id,
                translatedText: res?.translatedMessage || text,
                detectedLanguage: res?.detectedLanguage,
              };
            } catch (err) {
              console.warn("Translation failed for message", m.id, err);
              return { id: m.id, translatedText: text };
            }
          })
        );

        setTranslationsCache((prev) => {
          const updated = { ...prev };
          results.forEach((r) => {
            if (!updated[r.id]) updated[r.id] = {};
            updated[r.id][targetLang] = r.translatedText;
          });
          return updated;
        });
      }

      // Mark all messages as translated to display translated text
      const toggledMap: { [id: string]: boolean } = {};
      currentThread.forEach((m: any) => {
        toggledMap[m.id] = true;
      });
      setTranslatedMessages(toggledMap);
    } catch (err) {
      console.error("Batch thread translation failed:", err);
    } finally {
      setIsTranslatingThread(false);
    }
  };

  // Synchronize language selection with document attributes, storage, and chat translation
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("beneficiary_language", selectedLanguage);
      document.documentElement.lang = selectedLanguage;
      if (selectedLanguage === "ar" || selectedLanguage === "ur") {
        document.documentElement.dir = "rtl";
      } else {
        document.documentElement.dir = "ltr";
      }
    }
    if (chatTranslationTarget !== selectedLanguage) {
      handleTranslateThread(selectedLanguage);
    }
  }, [selectedLanguage]);

  const handleToggleTranslate = async (msgId: string | number) => {
    const thread = chatThreads[activeConversationId] || [];
    const msg = thread.find((m: any) => String(m.id) === String(msgId));
    if (!msg) return;

    const isCurrentlyShowing = !!translatedMessages[msgId];

    // If currently translated, clicking toggles back to original English
    if (isCurrentlyShowing) {
      setTranslatedMessages((prev) => ({ ...prev, [msgId]: false }));
      return;
    }

    // Determine target language: use current dropdown selection if not "en", otherwise default to Hindi "hi"
    let target = chatTranslationTarget;
    if (!target || target === "en") {
      target = "hi";
      setChatTranslationTarget("hi");
    }

    const textToTranslate = (msg.text || msg.voiceTranscript || "").trim();
    if (textToTranslate && !translationsCache[msgId]?.[target]) {
      setTranslatingMsgIds((prev) => ({ ...prev, [msgId]: true }));
      try {
        const res = await api.translateMessage({
          message: textToTranslate,
          sourceLanguage: "auto",
          targetLanguage: target,
        });
        if (res && res.translatedMessage) {
          setTranslationsCache((prev) => ({
            ...prev,
            [msgId]: {
              ...(prev[msgId] || {}),
              [target]: res.translatedMessage,
            },
          }));
        }
      } catch (err) {
        console.error("Dynamic single message translation failed:", err);
      } finally {
        setTranslatingMsgIds((prev) => ({ ...prev, [msgId]: false }));
      }
    }

    setTranslatedMessages((prev) => ({ ...prev, [msgId]: true }));
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordChangeSuccess(false);

    if (!currentPassword) {
      setPasswordError("Please enter your current password.");
      return;
    }

    if (!newPassword || newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setPasswordChangeSuccess(true);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmNewPassword("");
  };

  const markAllNotificationsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, unread: false })));
  };

  return (
    <div
      style={{
        backgroundColor: "#FBF7F9",
        height: activeTab === "messages" ? "100dvh" : undefined,
        minHeight: activeTab === "messages" ? "100dvh" : "100vh",
        maxHeight: activeTab === "messages" ? "100dvh" : undefined,
        overflow: activeTab === "messages" ? "hidden" : undefined,
        display: "flex",
        flexDirection: "row",
        color: "#241221",
        position: "relative"
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&family=Inter:wght@400;500;600;700&display=swap');

        *, *::before, *::after, html, body, button, input, select, textarea, table, th, td {
          font-family: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
          -webkit-font-smoothing: antialiased;
        }

        .beneficiary-desktop-sidebar {
          width: 260px;
          min-width: 260px;
          height: 100vh;
          height: 100dvh;
          position: sticky;
          top: 0;
          background-color: #ffffff;
          border-right: 1px solid rgba(230, 18, 126, 0.12);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 20px 14px;
          box-shadow: 2px 0 16px rgba(36, 18, 33, 0.03);
          z-index: 50;
          overflow-y: auto;
          flex-shrink: 0;
        }

        .beneficiary-messages-workspace {
          display: grid;
          grid-template-columns: 320px minmax(0, 1fr);
          gap: 16px;
          align-items: stretch;
          flex: 1;
          min-height: 0;
          height: 100%;
          overflow: hidden;
        }

        @media (max-width: 1023px) {
          .beneficiary-messages-workspace {
            grid-template-columns: 1fr !important;
            overflow-y: auto !important;
          }
        }

        .beneficiary-sidebar-btn {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 14px;
          border-radius: 12px;
          font-size: 13.5px;
          font-weight: 600;
          color: #334155;
          background: transparent;
          border: none;
          cursor: pointer;
          text-align: left;
          transition: all 0.15s ease;
          width: 100%;
        }

        .beneficiary-sidebar-btn:hover {
          background-color: #FFF5F9;
          color: #E6127E;
        }

        .beneficiary-sidebar-btn.active {
          background: linear-gradient(90deg, #E6127E 0%, #FF5FA0 100%) !important;
          color: #ffffff !important;
          font-weight: 700 !important;
          box-shadow: 0 4px 14px rgba(230, 18, 126, 0.3) !important;
        }

        .beneficiary-card {
          background-color: #ffffff;
          border: 1px solid rgba(230, 18, 126, 0.12);
          border-radius: 1.25rem;
          padding: 1.5rem;
          box-shadow: 0 4px 20px rgba(36, 18, 33, 0.03);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .beneficiary-card:hover {
          box-shadow: 0 8px 28px rgba(230, 18, 126, 0.07);
        }

        .beneficiary-kpi-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 1.25rem;
          margin-bottom: 2rem;
        }

        .btn-gradient-magenta {
          background: linear-gradient(90deg, #E6127E 0%, #FF5FA0 100%);
          color: #ffffff;
          font-weight: 700;
          border-radius: 0.75rem;
          box-shadow: 0 4px 14px rgba(230, 18, 126, 0.3);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.625rem 1.25rem;
          cursor: pointer;
          border: none;
        }

        .btn-gradient-magenta:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(230, 18, 126, 0.4);
        }

        .tab-badge {
          font-size: 10px;
          font-weight: 800;
          padding: 2px 7px;
          border-radius: 9999px;
          background-color: #FCE8F3;
          color: #B80C64;
        }

        .tab-badge.active-badge {
          background-color: #ffffff;
          color: #E6127E;
        }
      `}</style>

      {/* Mobile Drawer Backdrop */}
      {mobileSidebarOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(36, 18, 33, 0.5)",
            backdropFilter: "blur(4px)",
            zIndex: 40
          }}
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* 1. Left Sidebar Navigation (Matching exact specifications in user image) */}
      <aside
        className={`beneficiary-desktop-sidebar ${mobileSidebarOpen ? "fixed left-0 top-0" : "hidden lg:flex"}`}
      >
        <div>
          {/* Logo & Beneficiary Badge */}
          <div style={{ padding: "0 6px 16px 6px", borderBottom: "1px solid rgba(230, 18, 126, 0.08)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <Link to="/" title="The Zinthiya Trust Homepage" style={{ display: "block" }}>
                <ZinthiyaLogo />
              </Link>
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                className="lg:hidden"
                style={{
                  background: "none",
                  border: "none",
                  color: "#8E7287",
                  cursor: "pointer",
                  padding: "4px"
                }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "10px" }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "3px 10px",
                  borderRadius: "9999px",
                  fontSize: "10px",
                  fontWeight: 800,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  backgroundColor: "#FCE8F3",
                  color: "#B80C64"
                }}
              >
                <HeartHandshake size={12} />
                {t("portal_badge", "BENEFICIARY PORTAL")}
              </span>
            </div>
          </div>

          {/* Navigation Links in Exact Order of Provided Image */}
          <div style={{ marginTop: "16px" }}>
            <nav style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
              {navItems.map((item) => {
                const Icon = item.icon;
                const isSelected = activeTab === item.id;
                const isAction = (item as any).isAction;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (isAction && item.id === "logout") {
                        setShowLogoutModal(true);
                        setMobileSidebarOpen(false);
                      } else {
                        setActiveTab(item.id as BeneficiaryTab);
                        setMobileSidebarOpen(false);
                      }
                    }}
                    className={`beneficiary-sidebar-btn ${isSelected && !isAction ? "active" : ""}`}
                    style={
                      isAction && item.id === "logout"
                        ? { color: "#E11D48", marginTop: "4px" }
                        : {}
                    }
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <Icon
                        size={19}
                        style={{
                          color: isSelected && !isAction
                            ? "#ffffff"
                            : isAction
                            ? "#E11D48"
                            : "#64748B"
                        }}
                      />
                      <span>{item.label}</span>
                    </div>

                    {item.badge !== undefined && item.badge !== 0 && (
                      <span className={`tab-badge ${isSelected ? "active-badge" : ""}`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Sidebar Footer: Quick Helpline Support */}
        <div style={{ marginTop: "20px" }}>
          <div
            style={{
              padding: "12px",
              borderRadius: "12px",
              backgroundColor: "#FFF5F9",
              border: "1px solid rgba(230, 18, 126, 0.12)"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11px", fontWeight: 700, color: "#B80C64" }}>
              <PhoneCall size={14} />
              <span>{t("helpline_title", "Casework Helpline")}</span>
            </div>
            <div style={{ fontSize: "13px", fontWeight: 800, color: "#241221", marginTop: "3px" }}>
              0116 254 5168
            </div>
            <div style={{ fontSize: "10px", color: "#8E7287" }}>
              {t("helpline_hours", "Mon - Fri, 9:00am - 4:30pm")}
            </div>
          </div>
        </div>
      </aside>

      {/* 2. Main Content Area */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
          minHeight: activeTab === "messages" ? 0 : "100vh",
          height: activeTab === "messages" ? "100dvh" : undefined,
          maxHeight: activeTab === "messages" ? "100dvh" : undefined,
          overflow: activeTab === "messages" ? "hidden" : undefined
        }}
      >
        {/* Sticky Top Header Bar */}
        <header
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(10px)",
            borderBottom: "1px solid rgba(230, 18, 126, 0.12)",
            position: "sticky",
            top: 0,
            zIndex: 30,
            padding: "12px 24px",
            width: "100%",
            boxSizing: "border-box",
            flexShrink: 0
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
            {/* Mobile Menu Toggle & Title */}
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="lg:hidden"
                style={{
                  background: "none",
                  border: "1px solid rgba(36, 18, 33, 0.15)",
                  borderRadius: "8px",
                  padding: "6px",
                  color: "#241221",
                  cursor: "pointer"
                }}
              >
                <Menu size={20} />
              </button>

              <div>
                <h1 style={{ fontSize: "17px", fontWeight: 800, color: "#241221", margin: 0 }}>
                  {activeTab === "dashboard" && t("nav_dashboard", "Dashboard")}
                  {activeTab === "profile" && t("nav_profile", "My Profile")}
                  {activeTab === "assistance" && t("nav_assistance", "Allocated Assistance")}
                  {activeTab === "history" && t("nav_history", "Support History")}
                  {activeTab === "messages" && t("nav_messages", "Messages / Advocate")}
                  {activeTab === "notifications" && t("nav_notifications", "Notifications")}
                  {activeTab === "language" && t("nav_language", "Language Settings")}
                </h1>
                <p style={{ fontSize: "11px", color: "#8E7287", margin: 0 }}>
                  The Zinthiya Trust • {t("client_care_portal", "Client Care Portal")} • {t("case_ref", "Ref")}: {beneficiaryUser.referenceId}
                </p>
              </div>
            </div>

            {/* Quick Actions & Caseworker Status */}
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div
                className="hidden sm:flex"
                style={{
                  alignItems: "center",
                  gap: "6px",
                  padding: "5px 12px",
                  borderRadius: "9999px",
                  backgroundColor: "#ECFDF5",
                  border: "1px solid #A7F3D0",
                  fontSize: "11px",
                  fontWeight: 700,
                  color: "#065F46"
                }}
              >
                <span style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: "#10B981" }} />
                <span>{t("caseworker_prefix", "Caseworker:")} {translateAdvocateName(beneficiaryUser.caseWorker, selectedLanguage) || "Duty Caseworker"}</span>
              </div>

              <button
                type="button"
                onClick={() => setShowRequestModal(true)}
                className="btn-gradient-magenta"
                style={{ padding: "6px 14px", fontSize: "12px" }}
              >
                <span>{t("btn_request_support", "+ Request Support")}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowLogoutModal(true)}
                style={{
                  padding: "6px 12px",
                  borderRadius: "8px",
                  backgroundColor: "#ffffff",
                  border: "1px solid #E2E8F0",
                  color: "#64748B",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px"
                }}
                title="Sign out of beneficiary account"
              >
                <LogOut size={14} style={{ color: "#E11D48" }} />
                <span className="hidden sm:inline">{t("btn_logout", "Log out")}</span>
              </button>
            </div>
          </div>
        </header>

        {/* 3. Tab Content Viewport */}
        <main
          style={{
            flex: 1,
            padding: activeTab === "messages" ? "12px 20px" : "24px",
            width: "100%",
            boxSizing: "border-box",
            display: activeTab === "messages" ? "flex" : "block",
            flexDirection: activeTab === "messages" ? "column" : undefined,
            minHeight: 0,
            overflow: activeTab === "messages" ? "hidden" : "visible"
          }}
        >
          {portalDisabledByAdmin && (
            <div
              style={{
                padding: "16px 20px",
                borderRadius: "16px",
                backgroundColor: "#FEF2F2",
                border: "1px solid #FCA5A5",
                marginBottom: "24px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "16px",
                flexWrap: "wrap"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <AlertCircle size={22} style={{ color: "#DC2626", flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: "13px", fontWeight: 800, color: "#991B1B" }}>
                    Beneficiary Portal Offline Maintenance
                  </div>
                  <div style={{ fontSize: "12px", color: "#7F1D1D" }}>
                    The administrator has temporarily paused online submissions. Reach your duty caseworker directly at 0116 254 5168.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 1: DASHBOARD                                                          */}
          {/* ========================================================================= */}
          {activeTab === "dashboard" && (
            <div>
              {/* 1. Top Section: Beneficiary Name & Account/Profile Information */}
              <div
                style={{
                  background: "linear-gradient(135deg, #FFF5F9 0%, #FFFFFF 100%)",
                  border: "1px solid rgba(230, 18, 126, 0.15)",
                  borderRadius: "1.5rem",
                  padding: "24px",
                  marginBottom: "24px",
                  boxShadow: "0 4px 20px rgba(36, 18, 33, 0.03)"
                }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                    <div
                      style={{
                        width: "52px",
                        height: "52px",
                        borderRadius: "16px",
                        background: "linear-gradient(135deg, #E6127E 0%, #FF5FA0 100%)",
                        color: "#ffffff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 900,
                        fontSize: "20px",
                        boxShadow: "0 4px 14px rgba(230, 18, 126, 0.3)"
                      }}
                    >
                      {getInitials(beneficiaryUser.fullName)}
                    </div>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        <h2 style={{ fontSize: "22px", fontWeight: 900, color: "#241221", margin: 0 }}>
                          {beneficiaryUser.fullName}
                        </h2>
                        <span
                          style={{
                            padding: "2px 8px",
                            borderRadius: "9999px",
                            fontSize: "10px",
                            fontWeight: 800,
                            backgroundColor: "#ECFDF5",
                            color: "#065F46",
                            border: "1px solid #A7F3D0"
                          }}
                        >
                          {t("active_beneficiary", "ACTIVE BENEFICIARY")}
                        </span>
                      </div>
                      <p style={{ fontSize: "12px", color: "#8E7287", margin: "2px 0 0 0" }}>
                        {t("case_ref", "Case Ref:")} <strong style={{ color: "#E6127E", fontFamily: "monospace" }}>{beneficiaryUser.referenceId}</strong> • {t("gdpr_verified", "UK GDPR Verified Account")}
                      </p>
                    </div>
                  </div>

                  {/* Currency Switcher */}
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontSize: "11px", fontWeight: 700, color: "#8E7287" }}>
                      {t("display_currency", "Display Currency:")}
                    </span>
                    <div
                      style={{
                        display: "flex",
                        backgroundColor: "#F1F5F9",
                        borderRadius: "8px",
                        padding: "2px"
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setDashboardCurrency("INR")}
                        style={{
                          padding: "4px 8px",
                          borderRadius: "6px",
                          fontSize: "11px",
                          fontWeight: 700,
                          border: "none",
                          cursor: "pointer",
                          backgroundColor: dashboardCurrency === "INR" ? "#ffffff" : "transparent",
                          color: dashboardCurrency === "INR" ? "#E6127E" : "#64748B",
                          boxShadow: dashboardCurrency === "INR" ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
                        }}
                      >
                        ₹ INR
                      </button>
                      <button
                        type="button"
                        onClick={() => setDashboardCurrency("GBP")}
                        style={{
                          padding: "4px 8px",
                          borderRadius: "6px",
                          fontSize: "11px",
                          fontWeight: 700,
                          border: "none",
                          cursor: "pointer",
                          backgroundColor: dashboardCurrency === "GBP" ? "#ffffff" : "transparent",
                          color: dashboardCurrency === "GBP" ? "#E6127E" : "#64748B",
                          boxShadow: dashboardCurrency === "GBP" ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
                        }}
                      >
                        £ GBP
                      </button>
                    </div>
                  </div>
                </div>

                {/* Account / Profile Quick Information Grid */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                    gap: "12px",
                    marginTop: "18px",
                    paddingTop: "16px",
                    borderTop: "1px solid rgba(230, 18, 126, 0.1)"
                  }}
                >
                  <div style={{ fontSize: "12px" }}>
                    <span style={{ color: "#8E7287", display: "block", fontSize: "10px", fontWeight: 700, textTransform: "uppercase" }}>
                      {t("registered_contact", "Registered Contact")}
                    </span>
                    <strong style={{ color: "#241221" }}>{beneficiaryUser.phone}</strong>
                    <div style={{ color: "#64748B", fontSize: "11px" }}>{beneficiaryUser.email}</div>
                  </div>

                  <div style={{ fontSize: "12px" }}>
                    <span style={{ color: "#8E7287", display: "block", fontSize: "10px", fontWeight: 700, textTransform: "uppercase" }}>
                      {t("registered_home_address", "Registered Home Address")}
                    </span>
                    <strong style={{ color: "#241221" }}>{beneficiaryUser.address}</strong>
                    <div style={{ color: "#64748B", fontSize: "11px" }}>{beneficiaryUser.councilArea || beneficiaryUser.city || "Leicestershire Area"}</div>
                  </div>

                  <div style={{ fontSize: "12px" }}>
                    <span style={{ color: "#8E7287", display: "block", fontSize: "10px", fontWeight: 700, textTransform: "uppercase" }}>
                      {t("household_size", "Household Composition")}
                    </span>
                    <strong style={{ color: "#241221" }}>{beneficiaryUser.dependents}</strong>
                    <div style={{ color: "#64748B", fontSize: "11px" }}>{beneficiaryUser.tenancy}</div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end" }}>
                    <button
                      type="button"
                      onClick={() => setActiveTab("profile")}
                      style={{
                        padding: "6px 12px",
                        borderRadius: "8px",
                        backgroundColor: "#FCE8F3",
                        color: "#B80C64",
                        fontSize: "11px",
                        fontWeight: 700,
                        border: "none",
                        cursor: "pointer"
                      }}
                    >
                      {t("view_all", "Edit Account Info →")}
                    </button>
                  </div>
                </div>
              </div>

              {/* Hidden per PM request: Financial Assistance & Welfare Summary (100% Dynamic Database Records) */}
              {false && (
              <div
                className="beneficiary-card"
                style={{
                  marginBottom: "24px",
                  borderRadius: "1.25rem",
                  padding: "24px",
                  border: "1px solid rgba(230, 18, 126, 0.15)"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
                  <div>
                    <h3 style={{ fontSize: "16px", fontWeight: 800, color: "#241221", margin: 0 }}>
                      {t("assistance_title", "Financial Assistance & Welfare Summary")}
                    </h3>
                    <p style={{ fontSize: "12px", color: "#8E7287", margin: "2px 0 0 0" }}>
                      Live Trustee Record • {t("case_ref", "Case Ref:")} <span style={{ fontFamily: "monospace", color: "#E6127E", fontWeight: 700 }}>{beneficiaryUser.referenceId}</span>
                    </p>
                  </div>
                  <span
                    style={{
                      padding: "3px 10px",
                      borderRadius: "9999px",
                      fontSize: "11px",
                      fontWeight: 800,
                      backgroundColor: "#ECFDF5",
                      color: "#065F46",
                      border: "1px solid #A7F3D0"
                    }}
                  >
                    ● Trustee Certified
                  </span>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                    gap: "24px",
                    marginBottom: "24px"
                  }}
                >
                  {/* Support Received KPI */}
                  <div
                    style={{
                      padding: "16px 20px",
                      borderRadius: "14px",
                      backgroundColor: "#FBF7F9",
                      border: "1px solid rgba(230, 18, 126, 0.08)"
                    }}
                  >
                    <div style={{ fontSize: "13px", fontWeight: 700, color: "#64748B" }}>
                      {t("stat_distributed", "Support received")}
                    </div>
                    <div style={{ fontSize: "32px", fontWeight: 900, color: "#241221", marginTop: "6px" }}>
                      {formatAmount(liveStats.totalDistributed)}
                    </div>
                    <p style={{ fontSize: "11px", color: "#8E7287", margin: "4px 0 0 0" }}>
                      {t("kpi_distributed_sub", "Total approved and disbursed community relief aid.")}
                    </p>
                  </div>

                  {/* Hidden per PM request: Allocated Support KPI
                  <div
                    style={{
                      padding: "16px 20px",
                      borderRadius: "14px",
                      backgroundColor: "#FBF7F9",
                      border: "1px solid rgba(230, 18, 126, 0.08)"
                    }}
                  >
                    <div style={{ fontSize: "13px", fontWeight: 700, color: "#64748B" }}>
                      {t("stat_total_allocated", "Allocated support")}
                    </div>
                    <div style={{ fontSize: "32px", fontWeight: 900, color: "#E6127E", marginTop: "6px" }}>
                      {formatAmount(liveStats.totalAllocated)}
                    </div>
                    <p style={{ fontSize: "11px", color: "#8E7287", margin: "4px 0 0 0" }}>
                      {t("kpi_allocated_sub", "Current active grants and assistance undergoing fulfillment.")}
                    </p>
                  </div>
                  */}
                </div>

                {/* Recent Activity List (Dynamically populated from live requests and allocations) */}
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
                    <h4 style={{ fontSize: "14px", fontWeight: 800, color: "#241221", margin: 0 }}>
                      {t("recent_activity", "Recent activity")}
                    </h4>
                    {/* Hidden per PM request: View full ledger button
                    {assistanceRecords.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setActiveTab("history")}
                        style={{
                          background: "none",
                          border: "none",
                          fontSize: "11px",
                          fontWeight: 700,
                          color: "#E6127E",
                          cursor: "pointer"
                        }}
                      >
                        {t("view_all", "View full ledger →")}
                      </button>
                    )}
                    */}
                  </div>

                  {assistanceRecords.length > 0 ? (
                    <ul
                      style={{
                        margin: 0,
                        paddingLeft: "20px",
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px",
                        fontSize: "13.5px",
                        color: "#334155"
                      }}
                    >
                      {assistanceRecords.slice(0, 4).map((record) => (
                        <li key={record.id}>
                          <span style={{ fontWeight: 600 }}>{translateAssistanceType(record.type, selectedLanguage)}</span> –{" "}
                          <strong style={{ color: record.statusColor }}>{translateStatus(record.status, selectedLanguage)}</strong>
                          <span style={{ fontSize: "11px", color: "#8E7287", marginLeft: "8px" }}>
                            ({record.amountGBP !== "—" && record.amountGBP !== "Under Assessment" && record.amountGBP !== "Awaiting Review"
                              ? (dashboardCurrency === "INR" ? record.amountINR : record.amountGBP)
                              : (record.amountGBP === "Awaiting Review" ? translateStatus("Awaiting Review", selectedLanguage) : translateStatus(record.dateReceived, selectedLanguage))})
                          </span>
                        </li>
                      ))}
                      <li>
                        <span style={{ fontWeight: 600 }}>{t("assigned_advocate", "Advocate assigned")}</span> –{" "}
                        <strong style={{ color: "#059669" }}>{translateAdvocateName(beneficiaryUser.caseWorker, selectedLanguage)}</strong>
                      </li>
                    </ul>
                  ) : (
                    <div
                      style={{
                        padding: "16px",
                        borderRadius: "12px",
                        backgroundColor: "#F8FAFC",
                        border: "1px dashed #CBD5E1",
                        fontSize: "13px",
                        color: "#64748B",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: "12px"
                      }}
                    >
                      <div>
                        <strong>{t("no_recent_activity", "No active relief applications yet.")}</strong>
                        <div style={{ fontSize: "12px", color: "#94A3B8", marginTop: "2px" }}>
                          Need emergency food parcels, heating fuel vouchers, or debt relief?
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowRequestModal(true)}
                        className="btn-gradient-magenta"
                        style={{ padding: "8px 16px", fontSize: "12px" }}
                      >
                        <span>{t("btn_request_support", "+ Request Support")}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
              )}

              {/* 3. Two-Column Layout: Assigned Advocate Details & Recent Messages/Notifications */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                  gap: "24px"
                }}
              >
                {/* Assigned Advocate Details Card */}
                <div className="beneficiary-card">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                    <h3 style={{ fontSize: "15px", fontWeight: 800, color: "#241221", margin: 0 }}>
                      {t("advocate_details_title", "Assigned Advocate Details")}
                    </h3>
                    <span
                      style={{
                        padding: "2px 8px",
                        borderRadius: "9999px",
                        fontSize: "10px",
                        fontWeight: 800,
                        backgroundColor: "#ECFDF5",
                        color: "#065F46"
                      }}
                    >
                      {t("active_advocate_badge", "ACTIVE ADVOCATE")}
                    </span>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "16px" }}>
                    <div
                      style={{
                        width: "50px",
                        height: "50px",
                        borderRadius: "14px",
                        background: "linear-gradient(135deg, #E6127E 0%, #FF5FA0 100%)",
                        color: "#ffffff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 900,
                        fontSize: "18px"
                      }}
                    >
                      {getInitials(beneficiaryUser.caseWorker)}
                    </div>
                    <div>
                      <div style={{ fontSize: "15px", fontWeight: 800, color: "#241221" }}>
                        {translateAdvocateName(beneficiaryUser.caseWorker, selectedLanguage)}
                      </div>
                      <div style={{ fontSize: "11px", color: "#8E7287" }}>
                        {t("advocate_role_title", "Senior Family Welfare & Crisis Advocate")}
                      </div>
                      <div style={{ fontSize: "11px", color: "#10B981", fontWeight: 700, marginTop: "2px" }}>
                        {t("available_today", "• Available for Consultations Today")}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                      fontSize: "12px",
                      color: "#475569",
                      padding: "12px",
                      borderRadius: "12px",
                      backgroundColor: "#FBF7F9",
                      border: "1px solid rgba(230, 18, 126, 0.08)",
                      marginBottom: "16px"
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <PhoneCall size={14} style={{ color: "#E6127E" }} />
                      <span>{t("direct_helpline_label", "Direct Helpline:")} <strong>0116 254 5168 (ext 204)</strong></span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <MessagesSquare size={14} style={{ color: "#E6127E" }} />
                      <span>{t("duty_email_label", "Duty Email:")} <strong>casework@zinthiyatrust.org</strong></span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <Clock size={14} style={{ color: "#E6127E" }} />
                      <span>{t("duty_hours_text", "Duty Hours: Mon – Fri, 9:00am – 4:30pm")}</span>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "10px" }}>
                    <button
                      type="button"
                      onClick={() => setActiveTab("messages")}
                      className="btn-gradient-magenta"
                      style={{ padding: "8px 14px", fontSize: "12px", flex: 1 }}
                    >
                      <MessagesSquare size={14} />
                      <span>{t("btn_message_caseworker", "Message Caseworker")}</span>
                    </button>
                    <a
                      href="tel:01162545168"
                      style={{
                        padding: "8px 14px",
                        fontSize: "12px",
                        borderRadius: "0.75rem",
                        backgroundColor: "#FCE8F3",
                        color: "#B80C64",
                        textDecoration: "none",
                        fontWeight: 700,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px"
                      }}
                    >
                      <PhoneCall size={14} />
                      <span>{t("btn_call_caseworker", "Call Caseworker")}</span>
                    </a>
                  </div>
                </div>

                {/* Recent Messages or Notifications Card */}
                <div className="beneficiary-card">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        type="button"
                        onClick={() => setDashNoticeTab("messages")}
                        style={{
                          background: "none",
                          border: "none",
                          fontSize: "13px",
                          fontWeight: dashNoticeTab === "messages" ? 800 : 600,
                          color: dashNoticeTab === "messages" ? "#E6127E" : "#8E7287",
                          cursor: "pointer",
                          paddingBottom: "4px",
                          borderBottom: dashNoticeTab === "messages" ? "2px solid #E6127E" : "2px solid transparent"
                        }}
                      >
                        {t("tab_recent_messages", "Recent Messages")} (1)
                      </button>
                      <button
                        type="button"
                        onClick={() => setDashNoticeTab("notifications")}
                        style={{
                          background: "none",
                          border: "none",
                          fontSize: "13px",
                          fontWeight: dashNoticeTab === "notifications" ? 800 : 600,
                          color: dashNoticeTab === "notifications" ? "#E6127E" : "#8E7287",
                          cursor: "pointer",
                          paddingBottom: "4px",
                          borderBottom: dashNoticeTab === "notifications" ? "2px solid #E6127E" : "2px solid transparent"
                        }}
                      >
                        {t("tab_notifications", "Notifications")} ({notifications.length})
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveTab(dashNoticeTab === "messages" ? "messages" : "notifications")}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#E6127E",
                        fontSize: "11px",
                        fontWeight: 700,
                        cursor: "pointer"
                      }}
                    >
                      {t("view_all_arrow", "View all →")}
                    </button>
                  </div>

                  {dashNoticeTab === "messages" ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      <div
                        style={{
                          padding: "12px",
                          borderRadius: "12px",
                          backgroundColor: "#FFF5F9",
                          border: "1px solid rgba(230, 18, 126, 0.12)"
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
                          <span style={{ fontSize: "12px", fontWeight: 800, color: "#241221" }}>
                            {translateAdvocateName(beneficiaryUser.caseWorker, selectedLanguage)}
                          </span>
                          <span style={{ fontSize: "10px", color: "#8E7287" }}>
                            {t("duty_office_badge", "Duty Office")}
                          </span>
                        </div>
                        <p style={{ fontSize: "12px", color: "#475569", margin: 0, lineHeight: "1.5" }}>
                          {t("welcome_portal_message", '"Welcome to your Zinthiya Trust client portal. You can review your case file, check allocated aid, or request emergency assistance."')}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveTab("messages")}
                        style={{
                          width: "100%",
                          padding: "8px",
                          borderRadius: "10px",
                          backgroundColor: "#FBF7F9",
                          border: "1px solid rgba(230, 18, 126, 0.1)",
                          fontSize: "12px",
                          fontWeight: 700,
                          color: "#B80C64",
                          cursor: "pointer",
                          textAlign: "center"
                        }}
                      >
                        {t("btn_open_advocate_thread", "Open Advocate Messaging Thread →")}
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      {notifications.length === 0 ? (
                        <div style={{ padding: "16px", borderRadius: "12px", backgroundColor: "#FBF7F9", border: "1px dashed #CBD5E1", fontSize: "12px", color: "#64748B", textAlign: "center" }}>
                          {t("no_active_notifications", "No active notifications recorded.")}
                        </div>
                      ) : (
                        notifications.slice(0, 3).map((notif) => (
                          <div
                            key={notif.id}
                            style={{
                              padding: "12px",
                              borderRadius: "12px",
                              backgroundColor: notif.unread ? "#FFF5F9" : "#FBF7F9",
                              border: notif.unread ? "1px solid rgba(230, 18, 126, 0.2)" : "1px solid #F1F5F9"
                            }}
                          >
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "6px" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                <span style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: notif.unread ? "#E6127E" : "#3B82F6" }} />
                                <strong style={{ fontSize: "12px", color: "#241221" }}>{translateNotificationTitle(notif.title, selectedLanguage)}</strong>
                              </div>
                              <span style={{ fontSize: "10px", color: "#8E7287" }}>{translateDate(notif.time, selectedLanguage)}</span>
                            </div>
                            <p style={{ fontSize: "11px", color: "#64748B", margin: "4px 0 0 12px", lineHeight: "1.4" }}>
                              {translateNotificationBody(notif.body, selectedLanguage)}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 2: MY PROFILE                                                         */}
          {/* ========================================================================= */}
          {activeTab === "profile" && (
            <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "24px" }}>
              {/* Profile Top Summary Banner */}
              <div
                style={{
                  background: "linear-gradient(135deg, #FFF5F9 0%, #FFFFFF 100%)",
                  border: "1px solid rgba(230, 18, 126, 0.15)",
                  borderRadius: "1.5rem",
                  padding: "24px",
                  boxShadow: "0 4px 20px rgba(36, 18, 33, 0.03)"
                }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <div
                      style={{
                        width: "56px",
                        height: "56px",
                        borderRadius: "18px",
                        background: "linear-gradient(135deg, #E6127E 0%, #FF5FA0 100%)",
                        color: "#ffffff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 900,
                        fontSize: "22px",
                        boxShadow: "0 4px 14px rgba(230, 18, 126, 0.3)"
                      }}
                    >
                      {getInitials(beneficiaryUser.fullName)}
                    </div>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        <h2 style={{ fontSize: "22px", fontWeight: 900, color: "#241221", margin: 0 }}>
                          {beneficiaryUser.fullName}
                        </h2>
                        <span
                          style={{
                            padding: "2px 8px",
                            borderRadius: "9999px",
                            fontSize: "10px",
                            fontWeight: 800,
                            backgroundColor: "#ECFDF5",
                            color: "#065F46",
                            border: "1px solid #A7F3D0"
                          }}
                        >
                          {t("gdpr_verified", "UK GDPR VERIFIED")}
                        </span>
                      </div>
                      <p style={{ fontSize: "12px", color: "#8E7287", margin: "3px 0 0 0" }}>
                        Preferred Name: <strong>{beneficiaryUser.preferredName}</strong> • {t("case_ref", "Case Ref:")} <strong style={{ color: "#E6127E", fontFamily: "monospace" }}>{beneficiaryUser.referenceId}</strong>
                      </p>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span
                      style={{
                        padding: "4px 10px",
                        borderRadius: "8px",
                        fontSize: "11px",
                        fontWeight: 700,
                        backgroundColor: "#FCE8F3",
                        color: "#B80C64"
                      }}
                    >
                      {t("assigned_advocate", "Lead Advocate:")} {beneficiaryUser.caseWorker.split(" ")[0]} {beneficiaryUser.caseWorker.split(" ")[1]}
                    </span>
                  </div>
                </div>

                {/* Sub-Navigation Pills inside Profile */}
                <div
                  style={{
                    display: "flex",
                    gap: "8px",
                    marginTop: "20px",
                    paddingTop: "16px",
                    borderTop: "1px solid rgba(230, 18, 126, 0.1)",
                    overflowX: "auto"
                  }}
                >
                  {[
                    { id: "personal" as const, label: t("personal_details", "Personal Information"), icon: User },
                    { id: "contact" as const, label: t("contact_details", "Contact Details"), icon: PhoneCall },
                    { id: "address" as const, label: t("residential_address", "Address & Housing"), icon: MapPin },
                    { id: "password" as const, label: t("change_password", "Security & Password"), icon: Lock },
                  ].map((sub) => {
                    const SubIcon = sub.icon;
                    const isCurrent = profileSubTab === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => {
                          setProfileSubTab(sub.id);
                          setProfileSuccessMsg("");
                        }}
                        style={{
                          padding: "8px 14px",
                          borderRadius: "10px",
                          fontSize: "12px",
                          fontWeight: isCurrent ? 800 : 600,
                          backgroundColor: isCurrent ? "#E6127E" : "#ffffff",
                          color: isCurrent ? "#ffffff" : "#64748B",
                          border: isCurrent ? "none" : "1px solid #E2E8F0",
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          transition: "all 0.15s ease",
                          boxShadow: isCurrent ? "0 2px 8px rgba(230, 18, 126, 0.25)" : "none",
                          whiteSpace: "nowrap"
                        }}
                      >
                        <SubIcon size={14} />
                        <span>{sub.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Profile Update Success Toast */}
              {profileSuccessMsg && (
                <div
                  style={{
                    padding: "12px 16px",
                    borderRadius: "12px",
                    backgroundColor: "#ECFDF5",
                    border: "1px solid #A7F3D0",
                    color: "#065F46",
                    fontSize: "13px",
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    gap: "8px"
                  }}
                >
                  <Check size={18} />
                  <span>{profileSuccessMsg}</span>
                </div>
              )}

              {/* Sub-Section 1: Personal Information */}
              {profileSubTab === "personal" && (
                <div className="beneficiary-card">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                    <div>
                      <h3 style={{ fontSize: "16px", fontWeight: 800, color: "#241221", margin: 0 }}>
                        Personal Information
                      </h3>
                      <p style={{ fontSize: "12px", color: "#8E7287", margin: "2px 0 0 0" }}>
                        {t("profile_personal_sub", "View official records and update permitted client identification details.")}
                      </p>
                    </div>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setProfileSuccessMsg("Personal details updated successfully. Changes are now active.");
                    }}
                    style={{ display: "flex", flexDirection: "column", gap: "16px" }}
                  >
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "16px" }}>
                      {/* Full Legal Name (Protected) */}
                      <div>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
                          <label style={{ fontSize: "11px", fontWeight: 700, color: "#475569" }}>
                            {t("lbl_full_legal_name", "Full Legal Name (Official Record)")}
                          </label>
                          <span style={{ fontSize: "10px", color: "#94A3B8", display: "inline-flex", alignItems: "center", gap: "3px" }}>
                            <Lock size={10} /> {t("lbl_verified_record", "Verified Record")}
                          </span>
                        </div>
                        <input
                          type="text"
                          disabled
                          value={beneficiaryUser.fullName}
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            borderRadius: "10px",
                            border: "1px solid #E2E8F0",
                            backgroundColor: "#F8FAFC",
                            fontSize: "13px",
                            color: "#64748B"
                          }}
                        />
                        <p style={{ fontSize: "10px", color: "#94A3B8", margin: "3px 0 0 0" }}>
                          {t("lbl_legal_name_hint", "To update your official legal name, caseworker identity verification is required.")}
                        </p>
                      </div>

                      {/* Preferred Display Name (Permitted to edit) */}
                      <div>
                        <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                          {t("lbl_preferred_salutation", "Preferred Name / Salutation *")}
                        </label>
                        <input
                          type="text"
                          value={beneficiaryUser.preferredName}
                          onChange={(e) => setBeneficiaryUser({ ...beneficiaryUser, preferredName: e.target.value })}
                          placeholder="e.g. Sarah"
                          required
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            borderRadius: "10px",
                            border: "1.5px solid rgba(230, 18, 126, 0.25)",
                            fontSize: "13px",
                            outline: "none"
                          }}
                        />
                        <p style={{ fontSize: "10px", color: "#8E7287", margin: "3px 0 0 0" }}>
                          {t("lbl_preferred_name_hint", "How you prefer caseworkers and support staff to address you.")}
                        </p>
                      </div>

                      {/* Client Reference ID (Protected) */}
                      <div>
                        <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                          {t("lbl_case_reference_num", "Client Case Reference Number")}
                        </label>
                        <input
                          type="text"
                          disabled
                          value={beneficiaryUser.referenceId}
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            borderRadius: "10px",
                            border: "1px solid #E2E8F0",
                            backgroundColor: "#F8FAFC",
                            fontSize: "13px",
                            fontFamily: "monospace",
                            color: "#E6127E",
                            fontWeight: 700
                          }}
                        />
                      </div>

                      {/* Date of Birth (Protected) */}
                      <div>
                        <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                          {t("lbl_dob_verified", "Date of Birth (Verified)")}
                        </label>
                        <input
                          type="text"
                          disabled
                          value={beneficiaryUser.dob}
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            borderRadius: "10px",
                            border: "1px solid #E2E8F0",
                            backgroundColor: "#F8FAFC",
                            fontSize: "13px",
                            color: "#64748B"
                          }}
                        />
                      </div>

                      {/* Primary Language Preference */}
                      <div>
                        <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                          {t("lbl_pref_spoken_written", "Preferred Spoken & Written Language")}
                        </label>
                        <select
                          value={beneficiaryUser.primaryLanguage}
                          onChange={(e) => setBeneficiaryUser({ ...beneficiaryUser, primaryLanguage: e.target.value })}
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            borderRadius: "10px",
                            border: "1px solid rgba(230, 18, 126, 0.25)",
                            fontSize: "13px",
                            outline: "none",
                            backgroundColor: "#ffffff"
                          }}
                        >
                          <option>English (United Kingdom)</option>
                          <option>Gujarati (ગુજરાતી)</option>
                          <option>Hindi (हिन्दी)</option>
                          <option>Punjabi (ਪੰਜਾਬੀ)</option>
                          <option>Urdu (اردو)</option>
                          <option>Polish (Polski)</option>
                          <option>Somali (Af-Soomaali)</option>
                          <option>Arabic (العربية)</option>
                          <option>Bengali (বাংলা)</option>
                        </select>
                      </div>

                      {/* Interpreter Request Toggle */}
                      <div>
                        <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                          {t("lbl_interpreter_session", "Accredited Interpreter for In-Person Sessions")}
                        </label>
                        <div style={{ display: "flex", gap: "10px", marginTop: "6px" }}>
                          <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", cursor: "pointer" }}>
                            <input
                              type="radio"
                              name="interpreter"
                              checked={!beneficiaryUser.interpreterNeeded}
                              onChange={() => setBeneficiaryUser({ ...beneficiaryUser, interpreterNeeded: false })}
                              style={{ accentColor: "#E6127E" }}
                            />
                            <span>{t("opt_not_required", "Not required")}</span>
                          </label>
                          <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", cursor: "pointer" }}>
                            <input
                              type="radio"
                              name="interpreter"
                              checked={beneficiaryUser.interpreterNeeded}
                              onChange={() => setBeneficiaryUser({ ...beneficiaryUser, interpreterNeeded: true })}
                              style={{ accentColor: "#E6127E" }}
                            />
                            <span>{t("opt_require_interpreter", "Require Interpreter")}</span>
                          </label>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "8px" }}>
                      <button type="submit" className="btn-gradient-magenta" style={{ padding: "8px 20px", fontSize: "13px" }}>
                        <span>{t("btn_save_personal_info", "Save Personal Information")}</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Sub-Section 2: Contact Details */}
              {profileSubTab === "contact" && (
                <div className="beneficiary-card">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                    <div>
                      <h3 style={{ fontSize: "16px", fontWeight: 800, color: "#241221", margin: 0 }}>
                        {t("contact_details", "Contact Details & Communication Preferences")}
                      </h3>
                      <p style={{ fontSize: "12px", color: "#8E7287", margin: "2px 0 0 0" }}>
                        {t("profile_contact_sub", "Update your primary telephone, email, and emergency next-of-kin contacts.")}
                      </p>
                    </div>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setProfileSuccessMsg(`Contact details updated successfully. Caseworker ${beneficiaryUser.caseWorker} has been notified.`);
                    }}
                    style={{ display: "flex", flexDirection: "column", gap: "16px" }}
                  >
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "16px" }}>
                      {/* Primary Mobile */}
                      <div>
                        <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                          {t("lbl_primary_phone", "Primary Mobile Number (Receives SMS Vouchers & Codes) *")}
                        </label>
                        <div style={{ position: "relative" }}>
                          <PhoneCall size={15} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
                          <input
                            type="tel"
                            value={beneficiaryUser.phone}
                            onChange={(e) => setBeneficiaryUser({ ...beneficiaryUser, phone: e.target.value })}
                            required
                            style={{
                              width: "100%",
                              padding: "9px 12px 9px 34px",
                              borderRadius: "10px",
                              border: "1.5px solid rgba(230, 18, 126, 0.25)",
                              fontSize: "13px",
                              outline: "none"
                            }}
                          />
                        </div>
                      </div>

                      {/* Secondary Phone */}
                      <div>
                        <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                          {t("lbl_secondary_phone", "Alternative Telephone / Landline (Optional)")}
                        </label>
                        <div style={{ position: "relative" }}>
                          <PhoneCall size={15} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
                          <input
                            type="tel"
                            value={beneficiaryUser.altPhone}
                            onChange={(e) => setBeneficiaryUser({ ...beneficiaryUser, altPhone: e.target.value })}
                            placeholder="0116 ..."
                            style={{
                              width: "100%",
                              padding: "9px 12px 9px 34px",
                              borderRadius: "10px",
                              border: "1px solid #CBD5E1",
                              fontSize: "13px",
                              outline: "none"
                            }}
                          />
                        </div>
                      </div>

                      {/* Registered Email */}
                      <div>
                        <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                          {t("lbl_email_address", "Registered Email Address *")}
                        </label>
                        <div style={{ position: "relative" }}>
                          <Mail size={15} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
                          <input
                            type="email"
                            value={beneficiaryUser.email}
                            onChange={(e) => setBeneficiaryUser({ ...beneficiaryUser, email: e.target.value })}
                            required
                            style={{
                              width: "100%",
                              padding: "9px 12px 9px 34px",
                              borderRadius: "10px",
                              border: "1.5px solid rgba(230, 18, 126, 0.25)",
                              fontSize: "13px",
                              outline: "none"
                            }}
                          />
                        </div>
                      </div>

                      {/* {t("lbl_preferred_contact_method", "Preferred Contact Method")} */}
                      <div>
                        <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                          Preferred Contact Method
                        </label>
                        <select
                          value={beneficiaryUser.preferredContactMethod}
                          onChange={(e) => setBeneficiaryUser({ ...beneficiaryUser, preferredContactMethod: e.target.value })}
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            borderRadius: "10px",
                            border: "1px solid #CBD5E1",
                            fontSize: "13px",
                            outline: "none",
                            backgroundColor: "#ffffff"
                          }}
                        >
                          <option value="SMS & Email">{translateContactMethod("SMS & Email", selectedLanguage)}</option>
                          <option value="SMS Text Only">{translateContactMethod("SMS Text Only", selectedLanguage)}</option>
                          <option value="Telephone Voice Call">{translateContactMethod("Telephone Voice Call", selectedLanguage)}</option>
                          <option value="Email Only">{translateContactMethod("Email Only", selectedLanguage)}</option>
                          <option value="Encrypted Portal Message">{translateContactMethod("Encrypted Portal Message", selectedLanguage)}</option>
                        </select>
                      </div>

                      {/* Best Contact Time */}
                      <div>
                        <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                          {t("lbl_best_time_to_call", "Best Time to Call")}
                        </label>
                        <select
                          value={beneficiaryUser.contactHours}
                          onChange={(e) => setBeneficiaryUser({ ...beneficiaryUser, contactHours: e.target.value })}
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            borderRadius: "10px",
                            border: "1px solid #CBD5E1",
                            fontSize: "13px",
                            outline: "none",
                            backgroundColor: "#ffffff"
                          }}
                        >
                          <option value="Weekdays 09:00 - 16:30 (Anytime)">{translateContactHours("Weekdays 09:00 - 16:30 (Anytime)", selectedLanguage)}</option>
                          <option value="Morning (09:00 - 12:00)">{translateContactHours("Morning (09:00 - 12:00)", selectedLanguage)}</option>
                          <option value="Afternoon (12:00 - 16:30)">{translateContactHours("Afternoon (12:00 - 16:30)", selectedLanguage)}</option>
                        </select>
                      </div>

                      {/* Emergency Contact Name */}
                      <div>
                        <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                          {t("lbl_emergency_name", "Emergency Next of Kin Name")}
                        </label>
                        <input
                          type="text"
                          value={beneficiaryUser.emergencyContactName}
                          onChange={(e) => setBeneficiaryUser({ ...beneficiaryUser, emergencyContactName: e.target.value })}
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            borderRadius: "10px",
                            border: "1px solid #CBD5E1",
                            fontSize: "13px",
                            outline: "none"
                          }}
                        />
                      </div>

                      {/* Emergency Contact Phone */}
                      <div>
                        <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                          {t("lbl_emergency_phone", "Emergency Contact Number")}
                        </label>
                        <input
                          type="tel"
                          value={beneficiaryUser.emergencyContactPhone}
                          onChange={(e) => setBeneficiaryUser({ ...beneficiaryUser, emergencyContactPhone: e.target.value })}
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            borderRadius: "10px",
                            border: "1px solid #CBD5E1",
                            fontSize: "13px",
                            outline: "none"
                          }}
                        />
                      </div>

                      {/* Emergency Relationship */}
                      <div>
                        <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                          {t("lbl_emergency_rel", "Emergency Contact Relationship")}
                        </label>
                        <input
                          type="text"
                          value={beneficiaryUser.emergencyContactRelation}
                          onChange={(e) => setBeneficiaryUser({ ...beneficiaryUser, emergencyContactRelation: e.target.value })}
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            borderRadius: "10px",
                            border: "1px solid #CBD5E1",
                            fontSize: "13px",
                            outline: "none"
                          }}
                        />
                      </div>
                    </div>

                    <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "8px" }}>
                      <button type="submit" className="btn-gradient-magenta" style={{ padding: "8px 20px", fontSize: "13px" }}>
                        <span>{t("btn_save_contact_details", "Save Contact Details")}</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Sub-Section 3: Address & Housing Information */}
              {profileSubTab === "address" && (
                <div className="beneficiary-card">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                    <div>
                      <h3 style={{ fontSize: "16px", fontWeight: 800, color: "#241221", margin: 0 }}>
                        {t("residential_address", "Address & Housing Details")}
                      </h3>
                      <p style={{ fontSize: "12px", color: "#8E7287", margin: "2px 0 0 0" }}>
                        {t("profile_housing_sub", "Ensure your registered residence is accurate for utility vouchers, deliveries, and council benefits.")}
                      </p>
                    </div>
                    <span
                      style={{
                        padding: "3px 10px",
                        borderRadius: "9999px",
                        fontSize: "10px",
                        fontWeight: 800,
                        backgroundColor: "#ECFDF5",
                        color: "#065F46"
                      }}
                    >
                      {t("lbl_proof_verified", "PROOF VERIFIED")}
                    </span>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const combined = `${beneficiaryUser.addressLine1}, ${beneficiaryUser.city}, ${beneficiaryUser.postcode}`;
                      setBeneficiaryUser({ ...beneficiaryUser, address: combined });
                      setProfileSuccessMsg("Address information updated successfully. Casework records have been updated.");
                    }}
                    style={{ display: "flex", flexDirection: "column", gap: "16px" }}
                  >
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "16px" }}>
                      {/* Address Line 1 */}
                      <div style={{ gridColumn: "span 2" }}>
                        <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                          {t("lbl_address_line1", "Address Line 1 (Street & House Number) *")}
                        </label>
                        <input
                          type="text"
                          value={beneficiaryUser.addressLine1}
                          onChange={(e) => setBeneficiaryUser({ ...beneficiaryUser, addressLine1: e.target.value })}
                          required
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            borderRadius: "10px",
                            border: "1.5px solid rgba(230, 18, 126, 0.25)",
                            fontSize: "13px",
                            outline: "none"
                          }}
                        />
                      </div>

                      {/* Address Line 2 */}
                      <div>
                        <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                          {t("lbl_address_line2", "Address Line 2 (Flat / Apartment - Optional)")}
                        </label>
                        <input
                          type="text"
                          value={beneficiaryUser.addressLine2}
                          onChange={(e) => setBeneficiaryUser({ ...beneficiaryUser, addressLine2: e.target.value })}
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            borderRadius: "10px",
                            border: "1px solid #CBD5E1",
                            fontSize: "13px",
                            outline: "none"
                          }}
                        />
                      </div>

                      {/* {t("lbl_city", "Town / City *")}/}
                      <div>
                        <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                          Town / City *
                        </label>
                        <input
                          type="text"
                          value={beneficiaryUser.city}
                          onChange={(e) => setBeneficiaryUser({ ...beneficiaryUser, city: e.target.value })}
                          required
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            borderRadius: "10px",
                            border: "1.5px solid rgba(230, 18, 126, 0.25)",
                            fontSize: "13px",
                            outline: "none"
                          }}
                        />
                      </div>

                      {/* {t("lbl_postcode", "Postcode *")}/}
                      <div>
                        <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                          Postcode *
                        </label>
                        <input
                          type="text"
                          value={beneficiaryUser.postcode}
                          onChange={(e) => setBeneficiaryUser({ ...beneficiaryUser, postcode: e.target.value })}
                          required
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            borderRadius: "10px",
                            border: "1.5px solid rgba(230, 18, 126, 0.25)",
                            fontSize: "13px",
                            outline: "none",
                            textTransform: "uppercase"
                          }}
                        />
                      </div>

                      {/* Local Authority / Council (Read-only) */}
                      <div>
                        <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                          {t("council_area", "Local Authority / Council Area")}
                        </label>
                        <input
                          type="text"
                          disabled
                          value={beneficiaryUser.councilArea}
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            borderRadius: "10px",
                            border: "1px solid #E2E8F0",
                            backgroundColor: "#F8FAFC",
                            fontSize: "13px",
                            color: "#64748B"
                          }}
                        />
                      </div>

                      {/* Tenancy Type */}
                      <div style={{ gridColumn: "span 2" }}>
                        <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                          {t("lbl_housing_tenure", "Housing / Tenancy Status")}
                        </label>
                        <select
                          value={beneficiaryUser.tenancy}
                          onChange={(e) => setBeneficiaryUser({ ...beneficiaryUser, tenancy: e.target.value })}
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            borderRadius: "10px",
                            border: "1px solid #CBD5E1",
                            fontSize: "13px",
                            outline: "none",
                            backgroundColor: "#ffffff"
                          }}
                        >
                          <option value="Private Rented (Assured Shorthold)">{translateHousingTenure("Private Rented (Assured Shorthold)", selectedLanguage)}</option>
                          <option value="Council Housing (Local Authority)">{translateHousingTenure("Council Housing (Local Authority)", selectedLanguage)}</option>
                          <option value="Housing Association">{translateHousingTenure("Housing Association", selectedLanguage)}</option>
                          <option value="Temporary / Emergency Shelter">{translateHousingTenure("Temporary / Emergency Shelter", selectedLanguage)}</option>
                          <option value="Owner Occupier (Mortgage / Outright)">{translateHousingTenure("Owner Occupier (Mortgage / Outright)", selectedLanguage)}</option>
                          <option value="Supported / Refuge Accommodation">{translateHousingTenure("Supported / Refuge Accommodation", selectedLanguage)}</option>
                        </select>
                      </div>
                    </div>

                    <div
                      style={{
                        padding: "12px",
                        borderRadius: "12px",
                        backgroundColor: "#FFF5F9",
                        border: "1px solid rgba(230, 18, 126, 0.12)",
                        fontSize: "11px",
                        color: "#6A5364",
                        lineHeight: "1.5"
                      }}
                    >
                      <strong style={{ color: "#B80C64" }}>{t("lbl_note_relocating", "Note for Relocating:")}</strong> If you move to a new property, updating your address above ensures food hampers and utility vouchers are dispatched to your current home. Your caseworker may request a photo of your new tenancy agreement or Council Tax bill.
                    </div>

                    <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "8px" }}>
                      <button type="submit" className="btn-gradient-magenta" style={{ padding: "8px 20px", fontSize: "13px" }}>
                        <span>{t("btn_save_address", "Save Address Information")}</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Sub-Section 4: Security & Change Password */}
              {profileSubTab === "password" && (
                <div className="beneficiary-card" style={{ width: "100%" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                    <Lock size={18} style={{ color: "#E6127E" }} />
                    <h3 style={{ fontSize: "16px", fontWeight: 800, color: "#241221", margin: 0 }}>
                      Change Your Password
                    </h3>
                  </div>
                  <p style={{ fontSize: "12px", color: "#8E7287", margin: "0 0 20px 0" }}>
                    Keep your account secure with a strong password containing at least 8 characters.
                  </p>

                  {passwordChangeSuccess && (
                    <div style={{ padding: "10px 14px", borderRadius: "10px", backgroundColor: "#ECFDF5", border: "1px solid #A7F3D0", color: "#065F46", fontSize: "12px", fontWeight: 700, marginBottom: "16px", display: "flex", alignItems: "center", gap: "6px" }}>
                      <Check size={16} />
                      <span>{t("msg_pw_changed_success", "Your password has been changed successfully.")}</span>
                    </div>
                  )}

                  {passwordError && (
                    <div style={{ padding: "10px 14px", borderRadius: "10px", backgroundColor: "#FEF2F2", border: "1px solid #FCA5A5", color: "#991B1B", fontSize: "12px", fontWeight: 700, marginBottom: "16px", display: "flex", alignItems: "center", gap: "6px" }}>
                      <AlertCircle size={16} />
                      <span>{passwordError}</span>
                    </div>
                  )}

                  <form onSubmit={handlePasswordSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                        {t("lbl_current_pw", "Current Password *")}
                      </label>
                      <div style={{ position: "relative" }}>
                        <input
                          type={showCurrentPw ? "text" : "password"}
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          placeholder="••••••••••••"
                          required
                          style={{
                            width: "100%",
                            padding: "9px 36px 9px 12px",
                            borderRadius: "10px",
                            border: "1px solid rgba(230, 18, 126, 0.2)",
                            fontSize: "13px",
                            outline: "none"
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowCurrentPw(!showCurrentPw)}
                          style={{ position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#94A3B8", cursor: "pointer" }}
                        >
                          {showCurrentPw ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                        {t("lbl_new_pw", "New Password (8+ characters) *")}
                      </label>
                      <div style={{ position: "relative" }}>
                        <input
                          type={showNewPw ? "text" : "password"}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="••••••••••••"
                          required
                          style={{
                            width: "100%",
                            padding: "9px 36px 9px 12px",
                            borderRadius: "10px",
                            border: "1px solid rgba(230, 18, 126, 0.2)",
                            fontSize: "13px",
                            outline: "none"
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPw(!showNewPw)}
                          style={{ position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#94A3B8", cursor: "pointer" }}
                        >
                          {showNewPw ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                        {t("lbl_confirm_new_pw", "Confirm New Password *")}
                      </label>
                      <div style={{ position: "relative" }}>
                        <input
                          type={showConfirmPw ? "text" : "password"}
                          value={confirmNewPassword}
                          onChange={(e) => setConfirmNewPassword(e.target.value)}
                          placeholder="••••••••••••"
                          required
                          style={{
                            width: "100%",
                            padding: "9px 36px 9px 12px",
                            borderRadius: "10px",
                            border: "1px solid rgba(230, 18, 126, 0.2)",
                            fontSize: "13px",
                            outline: "none"
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPw(!showConfirmPw)}
                          style={{ position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#94A3B8", cursor: "pointer" }}
                        >
                          {showConfirmPw ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="btn-gradient-magenta"
                      style={{ padding: "8px 20px", fontSize: "13px", alignSelf: "flex-start", marginTop: "6px" }}
                    >
                      <span>{t("btn_update_password", "Update Password")}</span>
                    </button>
                  </form>
                </div>
              )}

              {/* Notice of Permitted vs Protected Records */}
              <div
                style={{
                  padding: "16px 20px",
                  borderRadius: "14px",
                  backgroundColor: "#FBF7F9",
                  border: "1px solid rgba(230, 18, 126, 0.12)",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "14px"
                }}
              >
                <ShieldCheck size={22} style={{ color: "#E6127E", flexShrink: 0, marginTop: "2px" }} />
                <div style={{ fontSize: "12px", color: "#475569", lineHeight: "1.6" }}>
                  <strong style={{ color: "#241221", display: "block", marginBottom: "2px" }}>
                    {t("gdpr_notice_title", "UK GDPR Data Protection & Permitted Changes")}
                  </strong>
                  {t("gdpr_notice_desc", "You can update your preferred name, primary/secondary phone numbers, email address, living address, communication methods, and password self-service at any time. Changes to legal names, dates of birth, or registered dependents require caseworker identity verification to maintain compliance with charitable grant awards.")}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 3: {t("kpi_allocated_support", "ALLOCATED SUPPORT")} (DEDICATED SEPARATE PAGE)                         */}
          {/* Requirements:                                                             */}
          {/* - Allocated support amount                                                */}
          {/* - Purpose of the allocation                                               */}
          {/* - Allocation date                                                         */}
          {/* - Current status                                                          */}
          {/* - Details of the assistance                                               */}
          {/* This helps beneficiaries understand what support the Trust approved.      */}
          {/* ========================================================================= */}
          {activeTab === "assistance" && (
            <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "24px" }}>
              {/* Header Title & Subtitle */}
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "16px" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span
                      style={{
                        padding: "3px 10px",
                        borderRadius: "9999px",
                        fontSize: "11px",
                        fontWeight: 800,
                        backgroundColor: "#FCE8F3",
                        color: "#B80C64"
                      }}
                    >
                      {t("approved_by_trustees", "APPROVED BY TRUSTEES")}
                    </span>
                    <span style={{ fontSize: "12px", color: "#8E7287" }}>
                      {t("case_ref", "Case Ref:")} {beneficiaryUser.referenceId}
                    </span>
                  </div>
                  <h2 style={{ fontSize: "22px", fontWeight: 900, color: "#241221", margin: "4px 0 0 0" }}>
                    {t("assistance_title", "Allocated Support & Approved Grants")}
                  </h2>
                  <p style={{ fontSize: "13px", color: "#6A5364", margin: "4px 0 0 0" }}>
                    {t("assistance_subtitle", "Official record of community aid, financial relief, and vouchers approved for you by The Zinthiya Trust.")}
                  </p>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  {/* Currency Switcher */}
                  <div
                    style={{
                      display: "flex",
                      backgroundColor: "#F1F5F9",
                      borderRadius: "8px",
                      padding: "2px"
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setDashboardCurrency("INR")}
                      style={{
                        padding: "4px 8px",
                        borderRadius: "6px",
                        fontSize: "11px",
                        fontWeight: 700,
                        border: "none",
                        cursor: "pointer",
                        backgroundColor: dashboardCurrency === "INR" ? "#ffffff" : "transparent",
                        color: dashboardCurrency === "INR" ? "#E6127E" : "#64748B",
                        boxShadow: dashboardCurrency === "INR" ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
                      }}
                    >
                      ₹ INR
                    </button>
                    <button
                      type="button"
                      onClick={() => setDashboardCurrency("GBP")}
                      style={{
                        padding: "4px 8px",
                        borderRadius: "6px",
                        fontSize: "11px",
                        fontWeight: 700,
                        border: "none",
                        cursor: "pointer",
                        backgroundColor: dashboardCurrency === "GBP" ? "#ffffff" : "transparent",
                        color: dashboardCurrency === "GBP" ? "#E6127E" : "#64748B",
                        boxShadow: dashboardCurrency === "GBP" ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
                      }}
                    >
                      £ GBP
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const firstItem = allocatedSupportRecords[0] || {
                        reference: beneficiaryUser.referenceId || "ZT-ALC-CERT",
                        title: "Official Trustee Allocation Certificate",
                        amountGBP: liveStats.totalAllocated ? `£${liveStats.totalAllocated}` : "£100.00",
                        purpose: "Consolidated trustee relief grant and crisis advocacy award.",
                      };
                      downloadAwardLetterPDF(firstItem, beneficiaryUser);
                    }}
                    style={{
                      padding: "8px 14px",
                      borderRadius: "10px",
                      backgroundColor: "#FCE8F3",
                      color: "#B80C64",
                      fontSize: "12px",
                      fontWeight: 700,
                      border: "none",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px"
                    }}
                  >
                    <Download size={14} />
                    <span>{t("download_award_summary", "Download Award Summary (PDF)")}</span>
                  </button>
                </div>
              </div>

              {/* 4 Summary Cards: Overview of Approved Support */}
              <div className="beneficiary-kpi-grid" style={{ marginBottom: "0" }}>
                <div className="beneficiary-card">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
                    <span style={{ fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "#8E7287" }}>
                      {t("stat_total_allocated", "Total Allocated Support")}
                    </span>
                    <div style={{ width: "28px", height: "28px", borderRadius: "8px", backgroundColor: "#EFF6FF", color: "#2563EB", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Wallet size={14} />
                    </div>
                  </div>
                  <div style={{ fontSize: "24px", fontWeight: 900, color: "#2563EB" }}>
                    {formatAmount(liveStats.totalAllocated)}
                  </div>
                  <div style={{ fontSize: "11px", color: "#2563EB", fontWeight: 700, marginTop: "2px" }}>
                    {allocatedSupportRecords.filter(r => r.statusTag !== "cancelled" && r.statusTag !== "rejected").length} {t("active_allocations_count", "Active Allocation(s)")}
                  </div>
                </div>

                <div className="beneficiary-card">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
                    <span style={{ fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "#8E7287" }}>
                      {t("active_approved_grants", "Active Approved Grants")}
                    </span>
                    <div style={{ width: "28px", height: "28px", borderRadius: "8px", backgroundColor: "#ECFDF5", color: "#059669", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <ShieldCheck size={14} />
                    </div>
                  </div>
                  <div style={{ fontSize: "24px", fontWeight: 900, color: "#059669" }}>
                    {allocatedSupportRecords.filter(r => r.statusTag !== "cancelled" && r.statusTag !== "rejected").length} {t("allocations_badge", "Allocations")}
                  </div>
                  <div style={{ fontSize: "11px", color: "#059669", fontWeight: 700, marginTop: "2px" }}>
                    {t("trustee_verified_auth", "100% Trustee Verified & Authorized")}
                  </div>
                </div>

                <div className="beneficiary-card">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
                    <span style={{ fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "#8E7287" }}>
                      {t("stat_pending_payout", "Pending Disbursement")}
                    </span>
                    <div style={{ width: "28px", height: "28px", borderRadius: "8px", backgroundColor: "#FFFBEB", color: "#B45309", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Clock size={14} />
                    </div>
                  </div>
                  <div style={{ fontSize: "24px", fontWeight: 900, color: "#B45309" }}>
                    {formatAmount(liveAllocations.filter((a: any) => a.status === 'ALLOCATED').reduce((sum: number, a: any) => sum + Number(a.allocatedAmount || 0), 0))}
                  </div>
                  <div style={{ fontSize: "11px", color: "#B45309", fontWeight: 700, marginTop: "2px" }}>
                    {liveAllocations.filter((a: any) => a.status === 'ALLOCATED').length > 0 ? "Under Scheduled Payout" : "All Allocations Current"}
                  </div>
                </div>

                <div className="beneficiary-card">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
                    <span style={{ fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "#8E7287" }}>
                      {t("stat_caseworker", "Assigned Lead Advocate")}
                    </span>
                    <div style={{ width: "28px", height: "28px", borderRadius: "8px", backgroundColor: "#FCE8F3", color: "#B80C64", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <User size={14} />
                    </div>
                  </div>
                  <div style={{ fontSize: "17px", fontWeight: 800, color: "#241221", marginTop: "4px" }}>
                    {translateAdvocateName(beneficiaryUser.caseWorker, selectedLanguage)}
                  </div>
                  <div style={{ fontSize: "11px", color: "#B80C64", fontWeight: 700, marginTop: "2px" }}>
                    0116 254 5168 ext. 204
                  </div>
                </div>
              </div>

              {/* Filter Pills, Search & View Switcher */}
              <div className="beneficiary-card" style={{ padding: "16px 20px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
                  {/* Status Filters */}
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    {[
                      { id: "all" as const, label: `${t("filter_all_records", "All")} (${allocatedSupportRecords.length})` },
                      { id: "pending" as const, label: `${t("filter_pending", "Pending Payout")} (${allocatedSupportRecords.filter(r => r.statusTag === "pending").length})` },
                      { id: "disbursed" as const, label: `${t("filter_disbursed_active", "Disbursed & Active")} (${allocatedSupportRecords.filter(r => r.statusTag === "disbursed").length})` },
                      { id: "cancelled" as const, label: `${t("filter_cancelled", "Cancelled")} (${allocatedSupportRecords.filter(r => r.statusTag === "cancelled" || r.statusTag === "rejected").length})` }
                    ].map((tab) => {
                      const isTabActive = allocationFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setAllocationFilter(tab.id)}
                          style={{
                            padding: "6px 12px",
                            borderRadius: "8px",
                            fontSize: "12px",
                            fontWeight: isTabActive ? 800 : 600,
                            backgroundColor: isTabActive ? "#E6127E" : "#F8FAFC",
                            color: isTabActive ? "#ffffff" : "#64748B",
                            border: isTabActive ? "none" : "1px solid #E2E8F0",
                            cursor: "pointer",
                            transition: "all 0.15s ease"
                          }}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                    {/* Search */}
                    <div style={{ position: "relative", minWidth: "240px" }}>
                      <Search size={14} style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
                      <input
                        type="text"
                        value={allocationSearch}
                        onChange={(e) => setAllocationSearch(e.target.value)}
                        placeholder={t("search_assistance_placeholder", "Search purpose, grant, ref...")}
                        style={{
                          width: "100%",
                          padding: "6px 12px 6px 30px",
                          borderRadius: "8px",
                          border: "1px solid #CBD5E1",
                          fontSize: "12px",
                          outline: "none"
                        }}
                      />
                    </div>

                    {/* View Switcher: Cards vs Table */}
                    <div style={{ display: "flex", backgroundColor: "#F1F5F9", borderRadius: "8px", padding: "2px" }}>
                      <button
                        type="button"
                        onClick={() => setAllocationViewMode("cards")}
                        style={{
                          padding: "5px 10px",
                          borderRadius: "6px",
                          fontSize: "11px",
                          fontWeight: 700,
                          border: "none",
                          cursor: "pointer",
                          backgroundColor: allocationViewMode === "cards" ? "#ffffff" : "transparent",
                          color: allocationViewMode === "cards" ? "#E6127E" : "#64748B",
                          boxShadow: allocationViewMode === "cards" ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
                        }}
                      >
                        {t("btn_grant_cards", "Grant Cards")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAllocationViewMode("table")}
                        style={{
                          padding: "5px 10px",
                          borderRadius: "6px",
                          fontSize: "11px",
                          fontWeight: 700,
                          border: "none",
                          cursor: "pointer",
                          backgroundColor: allocationViewMode === "table" ? "#ffffff" : "transparent",
                          color: allocationViewMode === "table" ? "#E6127E" : "#64748B",
                          boxShadow: allocationViewMode === "table" ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
                        }}
                      >
                        {t("btn_table_view", "Table View")}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* RENDER VIEW 1: DETAILED GRANT CARDS */}
              {allocationViewMode === "cards" ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                  {allocatedSupportRecords
                    .filter((item) => {
                      if (allocationFilter !== "all" && item.statusTag !== allocationFilter) return false;
                      if (
                        allocationSearch.trim() &&
                        !item.title.toLowerCase().includes(allocationSearch.toLowerCase()) &&
                        !item.purpose.toLowerCase().includes(allocationSearch.toLowerCase()) &&
                        !item.reference.toLowerCase().includes(allocationSearch.toLowerCase())
                      )
                        return false;
                      return true;
                    })
                    .map((item) => (
                      <div
                        key={item.id}
                        className="beneficiary-card"
                        style={{
                          padding: "22px",
                          borderLeft: `4px solid ${item.statusColor}`,
                          position: "relative"
                        }}
                      >
                        {/* Top Strip: Title, Category, Reference & Status */}
                        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", marginBottom: "16px" }}>
                          <div>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                              <span style={{ fontSize: "11px", fontWeight: 800, padding: "2px 8px", borderRadius: "6px", backgroundColor: "#FCE8F3", color: "#B80C64" }}>
                                {translateAssistanceType(item.category, selectedLanguage)}
                              </span>
                              <span style={{ fontSize: "12px", fontFamily: "monospace", color: "#64748B" }}>
                                Ref: {item.reference}
                              </span>
                            </div>
                            <h3 style={{ fontSize: "17px", fontWeight: 800, color: "#241221", margin: "6px 0 0 0" }}>
                              {translateAssistanceTitle(item.category, selectedLanguage)}
                            </h3>
                          </div>

                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <span
                              style={{
                                padding: "4px 12px",
                                borderRadius: "9999px",
                                fontSize: "11.5px",
                                fontWeight: 800,
                                backgroundColor: item.statusBg,
                                color: item.statusColor,
                                border: `1px solid ${item.statusColor}33`
                              }}
                            >
                              {translateStatus(item.status, selectedLanguage)}
                            </span>
                          </div>
                        </div>

                        {/* Middle Grid: Amount, Date, Purpose & Details */}
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                            gap: "18px",
                            backgroundColor: "#FBF7F9",
                            padding: "18px",
                            borderRadius: "14px",
                            border: "1px solid rgba(230, 18, 126, 0.08)",
                            marginBottom: "16px"
                          }}
                        >
                          {/* Column 1: Allocated Amount & Purpose */}
                          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                            {/* 1. Allocated Support Amount */}
                            <div>
                              <div style={{ fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "#8E7287" }}>
                                {t("alloc_amount", "Allocated Support Amount")}
                              </div>
                              <div style={{ fontSize: "26px", fontWeight: 900, color: "#E6127E", marginTop: "2px" }}>
                                {dashboardCurrency === "INR" ? item.amountINR : item.amountGBP}
                              </div>
                            </div>

                            {/* 2. Allocation Date */}
                            <div>
                              <div style={{ fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "#8E7287" }}>
                                {t("alloc_date", "Allocation Date")}
                              </div>
                              <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", fontWeight: 700, color: "#241221", marginTop: "2px" }}>
                                <Calendar size={14} style={{ color: "#E6127E" }} />
                                <span>{translateDate(item.allocationDate, selectedLanguage)}</span>
                                <span style={{ fontSize: "11px", color: "#8E7287", fontWeight: 500 }}>
                                  ({translateMilestoneStep(item.effectiveDate, selectedLanguage)})
                                </span>
                              </div>
                            </div>

                            {/* 3. Purpose of the Allocation */}
                            <div
                              style={{
                                backgroundColor: "#ffffff",
                                padding: "12px 14px",
                                borderRadius: "10px",
                                border: "1px solid rgba(230, 18, 126, 0.15)"
                              }}
                            >
                              <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "#B80C64" }}>
                                <Info size={13} />
                                <span>{t("alloc_purpose", "Purpose of Allocation")}</span>
                              </div>
                              <p style={{ fontSize: "12.5px", color: "#334155", margin: "4px 0 0 0", lineHeight: "1.55", fontWeight: 500 }}>
                                {translateDefaultPurpose(item.purpose, selectedLanguage)}
                              </p>
                            </div>
                          </div>

                          {/* Column 2: Assistance Details */}
                          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                            <div style={{ fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "#8E7287" }}>
                              {t("alloc_details_governance", "Assistance Details & Governance")}
                            </div>

                            <div style={{ fontSize: "12px", color: "#475569", lineHeight: "1.6" }}>
                              <div>
                                <strong style={{ color: "#241221" }}>{t("lbl_funding_partner", "Funding Partner:")}</strong> {translateFunder(item.funder, selectedLanguage)}
                              </div>
                              <div style={{ marginTop: "4px" }}>
                                <strong style={{ color: "#241221" }}>{t("lbl_supervising_caseworker", "Supervising Caseworker:")}</strong> {translateAdvocateName(item.caseworker, selectedLanguage)}
                              </div>
                              <div style={{ marginTop: "4px" }}>
                                <strong style={{ color: "#241221" }}>{t("lbl_disbursement_method", "Disbursement Method:")}</strong> {translateDisbursementMethod(item.disbursementMethod, selectedLanguage)}
                              </div>
                              <div style={{ marginTop: "4px" }}>
                                <strong style={{ color: "#241221" }}>{t("lbl_trustee_authority", "Trustee Authority:")}</strong> {translateTrusteeAuthority(item.authorizationBody, selectedLanguage)}
                              </div>
                              <div style={{ marginTop: "4px" }}>
                                <strong style={{ color: "#241221" }}>{t("lbl_permitted_use", "Permitted Use:")}</strong> {translatePermittedUse(item.usageGuidelines, selectedLanguage)}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* 4. Visual 4-Step Status Stepper */}
                        <div style={{ marginBottom: "16px" }}>
                          <div style={{ fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "#8E7287", marginBottom: "8px" }}>
                            {t("milestone_tracker_title", "Current Status & Milestone Tracker")}
                          </div>
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px" }}>
                            {item.steps.map((step, idx) => (
                              <div
                                key={idx}
                                style={{
                                  padding: "8px 10px",
                                  borderRadius: "8px",
                                  backgroundColor: step.done ? "#ECFDF5" : "#F8FAFC",
                                  border: step.done ? "1px solid #A7F3D0" : "1px solid #E2E8F0",
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: "2px"
                                }}
                              >
                                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                                  <div
                                    style={{
                                      width: "14px",
                                      height: "14px",
                                      borderRadius: "50%",
                                      backgroundColor: step.done ? "#059669" : "#CBD5E1",
                                      color: "#ffffff",
                                      fontSize: "9px",
                                      fontWeight: 800,
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center"
                                    }}
                                  >
                                    {step.done ? "✓" : idx + 1}
                                  </div>
                                  <span style={{ fontSize: "11px", fontWeight: 700, color: step.done ? "#065F46" : "#64748B" }}>
                                    {translateMilestoneStep(step.label, selectedLanguage)}
                                  </span>
                                </div>
                                <div style={{ fontSize: "10px", color: step.done ? "#059669" : "#94A3B8", paddingLeft: "18px" }}>
                                  {translateMilestoneStep(step.date, selectedLanguage) !== step.date
                                    ? translateMilestoneStep(step.date, selectedLanguage)
                                    : translateDate(step.date, selectedLanguage)}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Bottom Actions Bar */}
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px", paddingTop: "12px", borderTop: "1px solid rgba(230, 18, 126, 0.1)" }}>
                          <span style={{ fontSize: "11px", color: "#8E7287" }}>
                            {t("valid_through", "Valid Through:")} <strong>{translateValidity(item.validUntil, selectedLanguage)}</strong> • {t("certified_care_charter", "Certified Under The Zinthiya Trust Care Charter")}
                          </span>

                          <div style={{ display: "flex", gap: "8px" }}>
                            <button
                              type="button"
                              onClick={() => downloadAwardLetterPDF(item, beneficiaryUser)}
                              style={{
                                padding: "6px 12px",
                                borderRadius: "8px",
                                border: "1px solid #CBD5E1",
                                backgroundColor: "#ffffff",
                                color: "#475569",
                                fontSize: "11px",
                                fontWeight: 700,
                                cursor: "pointer",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "4px"
                              }}
                            >
                              <Download size={13} />
                              <span>{t("btn_award_letter_pdf", "Award Letter (PDF)")}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setSelectedAllocationDetail(item)}
                              style={{
                                padding: "6px 14px",
                                borderRadius: "8px",
                                backgroundColor: "#E6127E",
                                color: "#ffffff",
                                border: "none",
                                fontSize: "11px",
                                fontWeight: 700,
                                cursor: "pointer"
                              }}
                            >
                              {t("btn_view_full_details", "View Full Details →")}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                /* RENDER VIEW 2: STRUCTURED TABLE VIEW */
                <div className="beneficiary-card" style={{ padding: "20px" }}>
                  <div style={{ overflowX: "auto", borderRadius: "12px", border: "1px solid rgba(230, 18, 126, 0.12)" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "13px" }}>
                      <thead>
                        <tr style={{ backgroundColor: "#FBF7F9", borderBottom: "1.5px solid rgba(230, 18, 126, 0.12)" }}>
                          <th style={{ padding: "12px 16px", fontWeight: 800, color: "#241221" }}>{t("tbl_col_allocated_amount", "Allocated Amount")}</th>
                          <th style={{ padding: "12px 16px", fontWeight: 800, color: "#241221" }}>{t("tbl_col_purpose_ref", "Purpose of Allocation")}</th>
                          <th style={{ padding: "12px 16px", fontWeight: 800, color: "#241221" }}>{t("tbl_col_alloc_date", "Allocation Date")}</th>
                          <th style={{ padding: "12px 16px", fontWeight: 800, color: "#241221" }}>{t("tbl_col_current_status", "Current Status")}</th>
                          <th style={{ padding: "12px 16px", fontWeight: 800, color: "#241221", textAlign: "right" }}>{t("tbl_col_details_action", "Details & Action")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {allocatedSupportRecords
                          .filter((item) => {
                            if (allocationFilter !== "all" && item.statusTag !== allocationFilter) return false;
                            if (
                              allocationSearch.trim() &&
                              !item.title.toLowerCase().includes(allocationSearch.toLowerCase()) &&
                              !item.purpose.toLowerCase().includes(allocationSearch.toLowerCase()) &&
                              !item.reference.toLowerCase().includes(allocationSearch.toLowerCase())
                            )
                              return false;
                            return true;
                          })
                          .map((item) => (
                            <tr key={item.id} style={{ borderBottom: "1px solid #F1F5F9" }}>
                              {/* 1. Allocated Support Amount */}
                              <td style={{ padding: "14px 16px" }}>
                                <div style={{ fontSize: "16px", fontWeight: 900, color: "#E6127E" }}>
                                  {dashboardCurrency === "INR" ? item.amountINR : item.amountGBP}
                                </div>
                                <div style={{ fontSize: "11px", color: "#8E7287", marginTop: "2px" }}>
                                  Ref: <span style={{ fontFamily: "monospace" }}>{item.reference}</span>
                                </div>
                              </td>

                              {/* 2. Purpose of the Allocation */}
                              <td style={{ padding: "14px 16px", maxWidth: "320px" }}>
                                <div style={{ fontWeight: 700, color: "#241221", fontSize: "13px" }}>
                                  {translateAssistanceTitle(item.category, selectedLanguage)}
                                </div>
                                <div style={{ fontSize: "12px", color: "#475569", marginTop: "3px", lineHeight: "1.4" }}>
                                  {translateDefaultPurpose(item.purpose, selectedLanguage)}
                                </div>
                              </td>

                              {/* 3. Allocation Date */}
                              <td style={{ padding: "14px 16px", whiteSpace: "nowrap" }}>
                                <div style={{ fontWeight: 700, color: "#241221" }}>
                                  {translateDate(item.allocationDate, selectedLanguage)}
                                </div>
                                <div style={{ fontSize: "11px", color: "#8E7287" }}>
                                  {t("lbl_effective_date", "Effective:")} {translateMilestoneStep(item.effectiveDate, selectedLanguage)}
                                </div>
                              </td>

                              {/* 4. Current Status */}
                              <td style={{ padding: "14px 16px" }}>
                                <span
                                  style={{
                                    display: "inline-block",
                                    padding: "3px 10px",
                                    borderRadius: "9999px",
                                    fontSize: "11px",
                                    fontWeight: 800,
                                    backgroundColor: item.statusBg,
                                    color: item.statusColor
                                  }}
                                >
                                  {translateStatus(item.status, selectedLanguage)}
                                </span>
                              </td>

                              {/* 5. Details of the assistance & Action */}
                              <td style={{ padding: "14px 16px", textAlign: "right" }}>
                                <button
                                  type="button"
                                  onClick={() => setSelectedAllocationDetail(item)}
                                  style={{
                                    padding: "6px 12px",
                                    borderRadius: "6px",
                                    backgroundColor: "#FCE8F3",
                                    color: "#B80C64",
                                    border: "none",
                                    fontSize: "11px",
                                    fontWeight: 700,
                                    cursor: "pointer"
                                  }}
                                >
                                  {t("view_details", "View Details")}
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ALLOCATION DETAIL MODAL */}
              {selectedAllocationDetail && (
                <div
                  style={{
                    position: "fixed",
                    inset: 0,
                    backgroundColor: "rgba(36, 18, 33, 0.6)",
                    backdropFilter: "blur(4px)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 60,
                    padding: "16px"
                  }}
                  onClick={() => setSelectedAllocationDetail(null)}
                >
                  <div
                    style={{
                      backgroundColor: "#ffffff",
                      borderRadius: "20px",
                      padding: "24px",
                      maxWidth: "580px",
                      width: "100%",
                      boxShadow: "0 20px 40px rgba(36, 18, 33, 0.2)",
                      maxHeight: "90vh",
                      overflowY: "auto"
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Modal Header */}
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "16px" }}>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <span
                            style={{
                              padding: "3px 8px",
                              borderRadius: "6px",
                              fontSize: "10px",
                              fontWeight: 800,
                              backgroundColor: selectedAllocationDetail.statusBg,
                              color: selectedAllocationDetail.statusColor
                            }}
                          >
                            {translateStatus(selectedAllocationDetail.status, selectedLanguage).toUpperCase()}
                          </span>
                          <span style={{ fontSize: "11px", fontFamily: "monospace", color: "#8E7287" }}>
                            {selectedAllocationDetail.reference}
                          </span>
                        </div>
                        <h3 style={{ fontSize: "18px", fontWeight: 800, color: "#241221", margin: "4px 0 0 0" }}>
                          {translateAssistanceTitle(selectedAllocationDetail.category, selectedLanguage)}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedAllocationDetail(null)}
                        style={{ background: "none", border: "none", color: "#8E7287", cursor: "pointer", padding: "4px" }}
                      >
                        <X size={20} />
                      </button>
                    </div>

                    {/* Certificate Strip */}
                    <div
                      style={{
                        padding: "12px 14px",
                        borderRadius: "10px",
                        backgroundColor: "#FFF5F9",
                        border: "1px solid rgba(230, 18, 126, 0.15)",
                        marginBottom: "16px",
                        display: "flex",
                        alignItems: "center",
                        gap: "10px"
                      }}
                    >
                      <ShieldCheck size={20} style={{ color: "#E6127E", flexShrink: 0 }} />
                      <div style={{ fontSize: "11.5px", color: "#6A5364", lineHeight: "1.4" }}>
                        {t("modal_allocation_cert_notice", "This assistance package was formally reviewed and authorized by The Zinthiya Trust for beneficiary")} <strong>{beneficiaryUser.fullName}</strong> ({beneficiaryUser.referenceId}).
                      </div>
                    </div>

                    {/* 5 Key Information Fields */}
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "12px",
                        padding: "14px",
                        borderRadius: "12px",
                        backgroundColor: "#FBF7F9",
                        border: "1px solid rgba(230, 18, 126, 0.1)",
                        marginBottom: "16px",
                        fontSize: "12px"
                      }}
                    >
                      <div>
                        <span style={{ color: "#8E7287", fontSize: "10px", fontWeight: 700, textTransform: "uppercase" }}>
                          {t("alloc_amount", "Allocated Support Amount")}
                        </span>
                        <div style={{ fontSize: "18px", fontWeight: 900, color: "#E6127E", marginTop: "2px" }}>
                          {dashboardCurrency === "INR" ? selectedAllocationDetail.amountINR : selectedAllocationDetail.amountGBP}
                        </div>
                      </div>

                      <div>
                        <span style={{ color: "#8E7287", fontSize: "10px", fontWeight: 700, textTransform: "uppercase" }}>
                          {t("alloc_date", "Allocation Date")}
                        </span>
                        <div style={{ fontSize: "13px", fontWeight: 800, color: "#241221", marginTop: "3px" }}>
                          {translateDate(selectedAllocationDetail.allocationDate, selectedLanguage)}
                        </div>
                      </div>

                      <div>
                        <span style={{ color: "#8E7287", fontSize: "10px", fontWeight: 700, textTransform: "uppercase" }}>
                          {t("tbl_col_current_status", "Current Status")}
                        </span>
                        <div style={{ fontSize: "12px", fontWeight: 800, color: selectedAllocationDetail.statusColor, marginTop: "2px" }}>
                          {translateStatus(selectedAllocationDetail.status, selectedLanguage)}
                        </div>
                      </div>

                      <div>
                        <span style={{ color: "#8E7287", fontSize: "10px", fontWeight: 700, textTransform: "uppercase" }}>
                          {t("effective_date_label", "Effective / Payout Date")}
                        </span>
                        <div style={{ fontSize: "12px", fontWeight: 700, color: "#241221", marginTop: "2px" }}>
                          {translateMilestoneStep(selectedAllocationDetail.effectiveDate, selectedLanguage)}
                        </div>
                      </div>

                      <div style={{ gridColumn: "span 2" }}>
                        <span style={{ color: "#8E7287", fontSize: "10px", fontWeight: 700, textTransform: "uppercase" }}>
                          {t("alloc_purpose", "Purpose of the Allocation")}
                        </span>
                        <div style={{ fontSize: "12.5px", fontWeight: 600, color: "#241221", marginTop: "3px", lineHeight: "1.5" }}>
                          {translateDefaultPurpose(selectedAllocationDetail.purpose, selectedLanguage)}
                        </div>
                      </div>

                      <div style={{ gridColumn: "span 2" }}>
                        <span style={{ color: "#8E7287", fontSize: "10px", fontWeight: 700, textTransform: "uppercase" }}>
                          {t("lbl_disbursement_method", "Disbursement Method")}
                        </span>
                        <div style={{ fontSize: "12px", color: "#475569", marginTop: "2px" }}>
                          {translateDisbursementMethod(selectedAllocationDetail.disbursementMethod, selectedLanguage)}
                        </div>
                      </div>

                      <div style={{ gridColumn: "span 2" }}>
                        <span style={{ color: "#8E7287", fontSize: "10px", fontWeight: 700, textTransform: "uppercase" }}>
                          {t("funding_auth_label", "Funding Partner & Authorization")}
                        </span>
                        <div style={{ fontSize: "12px", color: "#475569", marginTop: "2px" }}>
                          {translateFunder(selectedAllocationDetail.funder, selectedLanguage)} • {translateTrusteeAuthority(selectedAllocationDetail.authorizationBody, selectedLanguage)}
                        </div>
                      </div>

                      <div style={{ gridColumn: "span 2" }}>
                        <span style={{ color: "#8E7287", fontSize: "10px", fontWeight: 700, textTransform: "uppercase" }}>
                          {t("lbl_supervising_caseworker", "Supervising Caseworker")}
                        </span>
                        <div style={{ fontSize: "12px", fontWeight: 700, color: "#241221", marginTop: "2px" }}>
                          {translateAdvocateName(selectedAllocationDetail.caseworker, selectedLanguage)} (Direct: 0116 254 5168)
                        </div>
                      </div>
                    </div>

                    {/* Permitted Use Guidelines */}
                    <div style={{ marginBottom: "20px" }}>
                      <span style={{ color: "#8E7287", fontSize: "11px", fontWeight: 700, textTransform: "uppercase" }}>
                        {t("permitted_terms_label", "Permitted Use & Terms")}
                      </span>
                      <p style={{ fontSize: "12px", color: "#475569", lineHeight: "1.5", margin: "4px 0 0 0" }}>
                        {translatePermittedUse(selectedAllocationDetail.usageGuidelines, selectedLanguage)}
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: "flex", gap: "10px" }}>
                      <button
                        type="button"
                        onClick={() => setSelectedAllocationDetail(null)}
                        style={{
                          flex: 1,
                          padding: "10px",
                          borderRadius: "10px",
                          border: "1px solid #CBD5E1",
                          backgroundColor: "#ffffff",
                          fontSize: "12px",
                          fontWeight: 700,
                          color: "#64748B",
                          cursor: "pointer"
                        }}
                      >
                        {t("btn_close", "Close")}
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadAwardLetterPDF(selectedAllocationDetail, beneficiaryUser)}
                        className="btn-gradient-magenta"
                        style={{ flex: 1, padding: "10px", fontSize: "12px" }}
                      >
                        <Download size={14} />
                        <span>{t("btn_print_notice", "Print Allocation Notice")}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 5: SUPPORT HISTORY (SEPARATE DEDICATED ARCHIVE PAGE)                   */}
          {/* ========================================================================= */}
          {activeTab === "history" && (
            <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "24px" }}>
              {/* Header Title & Subtitle */}
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "16px" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span
                      style={{
                        padding: "3px 10px",
                        borderRadius: "9999px",
                        fontSize: "11px",
                        fontWeight: 800,
                        backgroundColor: "#FCE8F3",
                        color: "#B80C64"
                      }}
                    >
                      {t("badge_support_archive", "SUPPORT ARCHIVE")}
                    </span>
                    <span style={{ fontSize: "12px", color: "#8E7287" }}>
                      {t("lbl_case_ref", "Case Ref:")} {beneficiaryUser.referenceId}
                    </span>
                  </div>
                  <h2 style={{ fontSize: "22px", fontWeight: 900, color: "#241221", margin: "4px 0 0 0" }}>
                    {t("history_title", "Support & Assistance History")}
                  </h2>
                  <p style={{ fontSize: "13px", color: "#6A5364", margin: "4px 0 0 0" }}>
                    {t("history_subtitle", "Review all community aid awarded, track allocation status, inspect disbursement dates, and download official relief statements.")}
                  </p>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  {/* Currency Switcher */}
                  <div
                    style={{
                      display: "flex",
                      backgroundColor: "#F1F5F9",
                      borderRadius: "8px",
                      padding: "2px"
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setDashboardCurrency("INR")}
                      style={{
                        padding: "4px 8px",
                        borderRadius: "6px",
                        fontSize: "11px",
                        fontWeight: 700,
                        border: "none",
                        cursor: "pointer",
                        backgroundColor: dashboardCurrency === "INR" ? "#ffffff" : "transparent",
                        color: dashboardCurrency === "INR" ? "#E6127E" : "#64748B",
                        boxShadow: dashboardCurrency === "INR" ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
                      }}
                    >
                      ₹ INR
                    </button>
                    <button
                      type="button"
                      onClick={() => setDashboardCurrency("GBP")}
                      style={{
                        padding: "4px 8px",
                        borderRadius: "6px",
                        fontSize: "11px",
                        fontWeight: 700,
                        border: "none",
                        cursor: "pointer",
                        backgroundColor: dashboardCurrency === "GBP" ? "#ffffff" : "transparent",
                        color: dashboardCurrency === "GBP" ? "#E6127E" : "#64748B",
                        boxShadow: dashboardCurrency === "GBP" ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
                      }}
                    >
                      £ GBP
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => downloadAssistanceHistorySummaryPDF(allocatedSupportRecords, beneficiaryUser)}
                    style={{
                      padding: "8px 14px",
                      borderRadius: "10px",
                      backgroundColor: "#FCE8F3",
                      color: "#B80C64",
                      fontSize: "12px",
                      fontWeight: 700,
                      border: "none",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px"
                    }}
                  >
                    <Download size={14} />
                    <span>{t("download_award_summary", "Download Summary (PDF)")}</span>
                  </button>
                </div>
              </div>

              {/* 3 Summary KPI Cards: Received, Allocated, Completed */}
              <div className="beneficiary-kpi-grid" style={{ marginBottom: "0" }}>
                <div className="beneficiary-card">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
                    <span style={{ fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "#8E7287" }}>
                      {t("kpi_support_received", "Support Received")}
                    </span>
                    <div style={{ width: "28px", height: "28px", borderRadius: "8px", backgroundColor: "#ECFDF5", color: "#059669", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Check size={14} />
                    </div>
                  </div>
                  <div style={{ fontSize: "24px", fontWeight: 900, color: "#241221" }}>
                    {formatAmount(liveStats.totalDistributed)}
                  </div>
                  <div style={{ fontSize: "11px", color: "#059669", fontWeight: 700, marginTop: "2px" }}>
                    {liveAllocations.filter((a: any) => a.status === 'DISTRIBUTED').length} {t("kpi_disbursed_received", "Grants Disbursed & Received")}
                  </div>
                </div>

                <div className="beneficiary-card">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
                    <span style={{ fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "#8E7287" }}>
                      {t("kpi_allocated_support", "Allocated Support")}
                    </span>
                    <div style={{ width: "28px", height: "28px", borderRadius: "8px", backgroundColor: "#EFF6FF", color: "#2563EB", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Wallet size={14} />
                    </div>
                  </div>
                  <div style={{ fontSize: "24px", fontWeight: 900, color: "#2563EB" }}>
                    {formatAmount(liveStats.totalAllocated)}
                  </div>
                  <div style={{ fontSize: "11px", color: "#2563EB", fontWeight: 700, marginTop: "2px" }}>
                    {liveAllocations.filter((a: any) => a.status === 'ALLOCATED').length} {t("kpi_pending_payout", "Grant(s) Pending Payout")}
                  </div>
                </div>

                <div className="beneficiary-card">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
                    <span style={{ fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "#8E7287" }}>
                      {t("kpi_total_tracked", "Total Assistance Tracked")}
                    </span>
                    <div style={{ width: "28px", height: "28px", borderRadius: "8px", backgroundColor: "#F1F5F9", color: "#475569", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <History size={14} />
                    </div>
                  </div>
                  <div style={{ fontSize: "24px", fontWeight: 900, color: "#475569" }}>
                    {assistanceRecords.length} {t("kpi_records", "Record(s)")}
                  </div>
                  <div style={{ fontSize: "11px", color: "#64748B", fontWeight: 700, marginTop: "2px" }}>
                    {assistanceRecords.length > 0 ? t("kpi_casework_ledger_active", "Official Casework Ledger Active") : t("no_history_records", "No Prior Assistance History")}
                  </div>
                </div>
              </div>

              {/* Assistance Records Table Section */}
              <div className="beneficiary-card" style={{ padding: "20px" }}>
                {/* Search Bar & Status Filter Tabs */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", marginBottom: "16px" }}>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    {[
                      { id: "all" as const, label: `${t("filter_all_records", "All Records")} (${assistanceRecords.length})` },
                      { id: "received" as const, label: `${t("filter_received", "Received")} (${assistanceRecords.filter((a: any) => a.status.toLowerCase() === "received").length})` },
                      { id: "approved" as const, label: `${t("filter_approved", "Approved")} (${assistanceRecords.filter((a: any) => a.status.toLowerCase() === "approved").length})` },
                      { id: "cancelled" as const, label: `${t("filter_cancelled", "Cancelled")} (${assistanceRecords.filter((a: any) => a.status.toLowerCase() === "cancelled" || a.status.toLowerCase() === "declined").length})` },
                      { id: "completed" as const, label: `${t("filter_completed", "Completed")} (${assistanceRecords.filter((a: any) => a.status.toLowerCase() === "completed").length})` },
                      { id: "applied" as const, label: `${t("tab_applied_requests", "Applied Requests")} (${allAppliedRequests.length})` }
                    ].map((tab) => {
                      const isTabActive = historyFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setHistoryFilter(tab.id)}
                          style={{
                            padding: "6px 12px",
                            borderRadius: "8px",
                            fontSize: "12px",
                            fontWeight: isTabActive ? 800 : 600,
                            backgroundColor: isTabActive ? "#E6127E" : "#F8FAFC",
                            color: isTabActive ? "#ffffff" : "#64748B",
                            border: isTabActive ? "none" : "1px solid #E2E8F0",
                            cursor: "pointer",
                            transition: "all 0.15s ease"
                          }}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div style={{ position: "relative", minWidth: "220px" }}>
                    <Search size={14} style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
                    <input
                      type="text"
                      value={historySearch}
                      onChange={(e) => setHistorySearch(e.target.value)}
                      placeholder={t("search_assistance_placeholder", "Search assistance...")}
                      style={{
                        width: "100%",
                        padding: "6px 12px 6px 30px",
                        borderRadius: "8px",
                        border: "1px solid #CBD5E1",
                        fontSize: "12px",
                        outline: "none"
                      }}
                    />
                  </div>
                </div>

                {/* Primary Assistance Ledger Table */}
                <div style={{ overflowX: "auto", borderRadius: "12px", border: "1px solid rgba(230, 18, 126, 0.12)" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "13px" }}>
                    <thead>
                      <tr style={{ backgroundColor: "#FBF7F9", borderBottom: "1.5px solid rgba(230, 18, 126, 0.12)" }}>
                        <th style={{ padding: "12px 16px", fontWeight: 800, color: "#241221" }}>{t("col_assistance_type", "Assistance type")}</th>
                        <th style={{ padding: "12px 16px", fontWeight: 800, color: "#241221" }}>{t("col_amount", "Amount")}</th>
                        <th style={{ padding: "12px 16px", fontWeight: 800, color: "#241221" }}>{t("col_status", "Status")}</th>
                        <th style={{ padding: "12px 16px", fontWeight: 800, color: "#241221" }}>{t("col_date", "Date")}</th>
                        <th style={{ padding: "12px 16px", fontWeight: 800, color: "#241221", textAlign: "right" }}>{t("col_action", "Action")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(historyFilter === "applied" ? allAppliedRequests : assistanceRecords).length === 0 ? (
                        <tr>
                          <td colSpan={5} style={{ padding: "36px 16px", textAlign: "center", color: "#8E7287" }}>
                            {historyFilter === "applied"
                              ? "No support applications submitted yet. Click '+ Request Support' at the top to apply."
                              : "No assistance records on file. Completed relief grants and disbursements will appear here."}
                          </td>
                        </tr>
                      ) : (
                        (historyFilter === "applied" ? allAppliedRequests : assistanceRecords)
                          .filter((item: any) => {
                            if (historyFilter !== "all" && historyFilter !== "applied") {
                              if (historyFilter === "cancelled") {
                                if (item.status.toLowerCase() !== "cancelled" && item.status.toLowerCase() !== "declined") return false;
                              } else if (item.status.toLowerCase() !== historyFilter) {
                                return false;
                              }
                            }
                            if (
                              historySearch.trim() &&
                              !item.type.toLowerCase().includes(historySearch.toLowerCase()) &&
                              !item.reference.toLowerCase().includes(historySearch.toLowerCase())
                            )
                              return false;
                            return true;
                          })
                          .map((record: any) => (
                            <tr key={record.id} style={{ borderBottom: "1px solid #F1F5F9" }}>
                              <td style={{ padding: "14px 16px" }}>
                                <div style={{ fontWeight: 700, color: "#241221" }}>
                                  {translateAssistanceType(record.type, selectedLanguage)}
                                </div>
                                <div style={{ fontSize: "11px", color: "#8E7287", marginTop: "2px", display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                                  <span>Ref: <span style={{ fontFamily: "monospace" }}>{record.reference}</span> • {translateAssistanceType(record.category, selectedLanguage)}</span>
                                  {record.urgency && (
                                    <span style={{ fontSize: "10px", fontWeight: 800, padding: "1px 6px", borderRadius: "4px", backgroundColor: record.urgency === "CRITICAL" ? "#FEE2E2" : "#FEF3C7", color: record.urgency === "CRITICAL" ? "#991B1B" : "#92400E" }}>
                                      {translateStatus(record.urgency, selectedLanguage)}
                                    </span>
                                  )}
                                  {record.documents && record.documents.length > 0 && (
                                    <span style={{ fontSize: "10px", fontWeight: 700, padding: "1px 6px", borderRadius: "4px", backgroundColor: "#FCE8F3", color: "#B80C64", display: "inline-flex", alignItems: "center", gap: "3px" }}>
                                      <Paperclip size={10} />
                                      {record.documents.length} File{record.documents.length > 1 ? "s" : ""}
                                    </span>
                                  )}
                                </div>
                              </td>

                              <td style={{ padding: "14px 16px", fontWeight: 800, color: record.amountINR === "—" || record.amountINR === "Awaiting Review" ? "#94A3B8" : "#241221", fontSize: "13px" }}>
                                {record.isAppliedRequest ? (
                                  record.hasAllocation ? (
                                    <span style={{ fontSize: "12px", color: "#059669", fontWeight: 800, backgroundColor: "#ECFDF5", padding: "3px 8px", borderRadius: "6px", border: "1px solid #A7F3D0" }}>
                                      {dashboardCurrency === "INR" ? record.amountINR : record.amountGBP}
                                    </span>
                                  ) : (
                                    <span style={{ fontSize: "11px", color: "#D97706", fontWeight: 700, backgroundColor: "#FFFBEB", padding: "2px 8px", borderRadius: "6px", border: "1px solid #FDE68A" }}>
                                      {translateStatus("Awaiting Triage", selectedLanguage)}
                                    </span>
                                  )
                                ) : (
                                  dashboardCurrency === "INR" ? record.amountINR : record.amountGBP
                                )}
                              </td>

                              <td style={{ padding: "14px 16px" }}>
                                <span
                                  style={{
                                    display: "inline-block",
                                    padding: "3px 10px",
                                    borderRadius: "9999px",
                                    fontSize: "11px",
                                    fontWeight: 800,
                                    backgroundColor: record.statusBg,
                                    color: record.statusColor
                                  }}
                                >
                                  {translateStatus(record.status, selectedLanguage)}
                                </span>
                              </td>

                              <td style={{ padding: "14px 16px", color: "#64748B", fontSize: "12px" }}>
                                <div>{translateDate(record.dateReceived, selectedLanguage)}</div>
                                <div style={{ fontSize: "10px", color: "#94A3B8" }}>
                                  {record.isAppliedRequest ? t("lbl_submitted_by_client", "Submitted by client") : `${t("lbl_allocated_prefix", "Allocated: ")}${translateDate(record.dateAllocated, selectedLanguage)}`}
                                </div>
                              </td>

                              <td style={{ padding: "14px 16px", textAlign: "right" }}>
                                <button
                                  type="button"
                                  onClick={() => setSelectedAssistanceDetail(record)}
                                  style={{
                                    padding: "5px 12px",
                                    borderRadius: "6px",
                                    backgroundColor: "#FCE8F3",
                                    color: "#B80C64",
                                    border: "none",
                                    fontSize: "11px",
                                    fontWeight: 700,
                                    cursor: "pointer"
                                  }}
                                >
                                  {t("btn_view_details", "View Details")}
                                </button>
                              </td>
                            </tr>
                          ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div style={{ marginTop: "12px", fontSize: "11px", color: "#94A3B8" }}>
                  {t("footer_certified_ledger", "Certified official assistance ledger for {name} • UK Charity No. 1137350.").replace("{name}", beneficiaryUser.fullName)}
                </div>
              </div>

              {/* Chronological Milestone Timeline */}
              <div className="beneficiary-card">
                <h3 style={{ fontSize: "16px", fontWeight: 800, color: "#241221", margin: "0 0 4px 0" }}>
                  {t("milestones_title", "Casework Milestones & Timeline")}
                </h3>
                <p style={{ fontSize: "12px", color: "#8E7287", margin: "0 0 20px 0" }}>
                  {t("milestones_sub", "Step-by-step history of consultations, grant distributions, and completed assessments.")}
                </p>

                <div style={{ position: "relative", paddingLeft: "24px", borderLeft: "2px solid rgba(230, 18, 126, 0.2)", display: "flex", flexDirection: "column", gap: "20px" }}>
                  {assistanceRecords.length > 0 ? (
                    assistanceRecords.slice(0, 4).map((rec: any, idx: number) => (
                      <div key={rec.id || idx}>
                        <div style={{ position: "absolute", left: "-7px", width: "12px", height: "12px", borderRadius: "50%", backgroundColor: rec.statusColor }} />
                        <div style={{ fontSize: "11px", fontWeight: 800, color: rec.statusColor }}>
                          {rec.dateReceived ? translateDate(rec.dateReceived, selectedLanguage).toUpperCase() : t("badge_recorded", "RECORDED")}
                        </div>
                        <h4 style={{ fontSize: "14px", fontWeight: 800, color: "#241221", margin: "2px 0" }}>
                          {translateAssistanceType(rec.type, selectedLanguage)} – {translateStatus(rec.status, selectedLanguage)}
                        </h4>
                        <p style={{ fontSize: "12px", color: "#64748B", margin: 0 }}>
                          {translateDefaultPurpose(rec.description, selectedLanguage)}
                        </p>
                      </div>
                    ))
                  ) : null}

                  <div>
                    <div style={{ position: "absolute", left: "-7px", width: "12px", height: "12px", borderRadius: "50%", backgroundColor: "#94A3B8" }} />
                    <div style={{ fontSize: "11px", fontWeight: 800, color: "#64748B" }}>{t("step_intake_assigned", "CASE INTAKE & ADVOCATE ASSIGNED")}</div>
                    <h4 style={{ fontSize: "14px", fontWeight: 800, color: "#241221", margin: "2px 0" }}>
                      {t("step_account_active", "Beneficiary Account Active & Verified")}
                    </h4>
                    <p style={{ fontSize: "12px", color: "#64748B", margin: 0 }}>
                      {t("lbl_intake_case_ref", "Intake registered under Case Ref:")} <strong style={{ fontFamily: "monospace", color: "#E6127E" }}>{beneficiaryUser.referenceId}</strong> • {t("caseworker_prefix", "Caseworker:")} <strong>{translateAdvocateName(beneficiaryUser.caseWorker, selectedLanguage)}</strong>.
                    </p>
                  </div>
                </div>
              </div>

              {/* History Record Detail Modal */}
              {selectedAssistanceDetail && (
                <div
                  style={{
                    position: "fixed",
                    inset: 0,
                    backgroundColor: "rgba(36, 18, 33, 0.6)",
                    backdropFilter: "blur(4px)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 60,
                    padding: "16px"
                  }}
                  onClick={() => setSelectedAssistanceDetail(null)}
                >
                  <div
                    style={{
                      backgroundColor: "#ffffff",
                      borderRadius: "20px",
                      padding: "24px",
                      maxWidth: "520px",
                      width: "100%",
                      boxShadow: "0 20px 40px rgba(36, 18, 33, 0.2)"
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                          <span
                            style={{
                              padding: "3px 8px",
                              borderRadius: "6px",
                              fontSize: "10px",
                              fontWeight: 800,
                              backgroundColor: selectedAssistanceDetail.statusBg,
                              color: selectedAssistanceDetail.statusColor
                            }}
                          >
                            {translateStatus(selectedAssistanceDetail.status, selectedLanguage).toUpperCase()}
                          </span>
                          {selectedAssistanceDetail.urgency && (
                            <span
                              style={{
                                padding: "3px 8px",
                                borderRadius: "6px",
                                fontSize: "10px",
                                fontWeight: 800,
                                backgroundColor: selectedAssistanceDetail.urgency === "CRITICAL" ? "#FEE2E2" : "#FEF3C7",
                                color: selectedAssistanceDetail.urgency === "CRITICAL" ? "#991B1B" : "#92400E"
                              }}
                            >
                              {translateStatus(selectedAssistanceDetail.urgency, selectedLanguage)} {t("col_urgency", "URGENCY").toUpperCase()}
                            </span>
                          )}
                        </div>
                        <h3 style={{ fontSize: "17px", fontWeight: 800, color: "#241221", margin: "4px 0 0 0" }}>
                          {translateAssistanceType(selectedAssistanceDetail.type, selectedLanguage)}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedAssistanceDetail(null)}
                        style={{ background: "none", border: "none", color: "#8E7287", cursor: "pointer", padding: "4px" }}
                      >
                        <X size={18} />
                      </button>
                    </div>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "12px",
                        padding: "14px",
                        borderRadius: "12px",
                        backgroundColor: "#FBF7F9",
                        border: "1px solid rgba(230, 18, 126, 0.1)",
                        marginBottom: "16px",
                        fontSize: "12px"
                      }}
                    >
                      <div>
                        <span style={{ color: "#8E7287", fontSize: "10px", fontWeight: 700, textTransform: "uppercase" }}>
                          {selectedAssistanceDetail.isAppliedRequest ? t("lbl_app_stage", "Application Stage") : t("lbl_award_amount", "Award Amount")}
                        </span>
                        <div style={{ fontSize: "14px", fontWeight: 900, color: "#E6127E", marginTop: "2px" }}>
                          {selectedAssistanceDetail.isAppliedRequest ? selectedAssistanceDetail.status : (dashboardCurrency === "INR" ? selectedAssistanceDetail.amountINR : selectedAssistanceDetail.amountGBP)}
                        </div>
                      </div>

                      <div>
                        <span style={{ color: "#8E7287", fontSize: "10px", fontWeight: 700, textTransform: "uppercase" }}>
                          {t("lbl_reference_id", "Reference ID")}
                        </span>
                        <div style={{ fontSize: "12px", fontWeight: 700, color: "#241221", fontFamily: "monospace", marginTop: "4px" }}>
                          {selectedAssistanceDetail.reference}
                        </div>
                      </div>

                      <div>
                        <span style={{ color: "#8E7287", fontSize: "10px", fontWeight: 700, textTransform: "uppercase" }}>
                          {t("col_date", "Date Submitted")}
                        </span>
                        <div style={{ fontSize: "12px", fontWeight: 700, color: "#241221", marginTop: "2px" }}>
                          {selectedAssistanceDetail.dateAllocated}
                        </div>
                      </div>

                      <div>
                        <span style={{ color: "#8E7287", fontSize: "10px", fontWeight: 700, textTransform: "uppercase" }}>
                          {t("col_category", "Assistance Category")}
                        </span>
                        <div style={{ fontSize: "12px", fontWeight: 700, color: "#241221", marginTop: "2px" }}>
                          {translateAssistanceType(selectedAssistanceDetail.category, selectedLanguage)}
                        </div>
                      </div>

                      <div style={{ gridColumn: "span 2" }}>
                        <span style={{ color: "#8E7287", fontSize: "10px", fontWeight: 700, textTransform: "uppercase" }}>
                          {t("lbl_supervising_caseworker", "Supervising Caseworker / Reviewer")}
                        </span>
                        <div style={{ fontSize: "12px", fontWeight: 700, color: "#241221", marginTop: "2px" }}>
                          {translateAdvocateName(selectedAssistanceDetail.caseworker, selectedLanguage)} (The Zinthiya Trust)
                        </div>
                      </div>
                    </div>

                    <div style={{ marginBottom: "16px" }}>
                      <span style={{ color: "#8E7287", fontSize: "11px", fontWeight: 800, textTransform: "uppercase" }}>
                        {selectedAssistanceDetail.isAppliedRequest ? t("lbl_submitted_for_approval", "What You Submitted for Admin Approval:") : t("lbl_assistance_notes", "Assistance Scope & Notes:")}
                      </span>
                      <p style={{ fontSize: "12px", color: "#475569", lineHeight: "1.6", margin: "4px 0 0 0", padding: "10px 12px", backgroundColor: "#F8FAFC", borderRadius: "10px", border: "1px solid #E2E8F0" }}>
                        {selectedAssistanceDetail.description}
                      </p>
                    </div>

                    {/* Supporting Documents Given for Approval */}
                    {selectedAssistanceDetail.documents && Array.isArray(selectedAssistanceDetail.documents) && selectedAssistanceDetail.documents.length > 0 && (
                      <div style={{ marginBottom: "16px" }}>
                        <span style={{ color: "#8E7287", fontSize: "11px", fontWeight: 800, textTransform: "uppercase", display: "flex", alignItems: "center", gap: "5px" }}>
                          <Paperclip size={13} style={{ color: "#E6127E" }} />
                          {t("lbl_supporting_docs_approval", "Supporting Documents Given for Approval")} ({selectedAssistanceDetail.documents.length}):
                        </span>
                        <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "6px", maxHeight: "160px", overflowY: "auto" }}>
                          {selectedAssistanceDetail.documents.map((doc: any, i: number) => (
                            <div
                              key={doc.id || i}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                padding: "8px 12px",
                                borderRadius: "8px",
                                backgroundColor: "#FFF5F9",
                                border: "1px solid rgba(230, 18, 126, 0.15)",
                                fontSize: "12px"
                              }}
                            >
                              <div style={{ display: "flex", alignItems: "center", gap: "8px", overflow: "hidden" }}>
                                <FileText size={15} style={{ color: "#E6127E", flexShrink: 0 }} />
                                <span style={{ fontWeight: 700, color: "#241221", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "230px" }} title={doc.name}>
                                  {doc.name}
                                </span>
                                <span style={{ fontSize: "10px", color: "#64748B", flexShrink: 0 }}>
                                  ({doc.size || "File"})
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleViewDoc(doc)}
                                style={{
                                  padding: "4px 8px",
                                  borderRadius: "6px",
                                  backgroundColor: "#ffffff",
                                  border: "1px solid rgba(230, 18, 126, 0.25)",
                                  color: "#E6127E",
                                  fontSize: "11px",
                                  fontWeight: 700,
                                  cursor: "pointer",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "4px"
                                }}
                              >
                                <Eye size={12} />
                                <span>{t("btn_view_file", "View File")}</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Linked Charitable Fund Allocations */}
                    {selectedAssistanceDetail.linkedAllocations && selectedAssistanceDetail.linkedAllocations.length > 0 && (
                      <div style={{ marginBottom: "16px", padding: "12px", borderRadius: "12px", backgroundColor: "#FCE8F3", border: "1px solid #FBCFE8" }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
                          <span style={{ color: "#B80C64", fontSize: "11px", fontWeight: 800, textTransform: "uppercase", display: "flex", alignItems: "center", gap: "5px" }}>
                            <Wallet size={13} style={{ color: "#E6127E" }} />
                            <span>{t("lbl_linked_allocations", "Linked Assistance Allocations")} ({selectedAssistanceDetail.linkedAllocations.length}):</span>
                          </span>
                          <span style={{ fontSize: "12px", fontWeight: 900, color: "#9D174D" }}>
                            {t("lbl_total_colon", "Total:")} {dashboardCurrency === "INR" ? selectedAssistanceDetail.amountINR : selectedAssistanceDetail.amountGBP}
                          </span>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                          {selectedAssistanceDetail.linkedAllocations.map((alloc: any, i: number) => (
                            <div
                              key={alloc.id || i}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                padding: "8px 12px",
                                borderRadius: "8px",
                                backgroundColor: "#FFFFFF",
                                border: "1px solid rgba(230, 18, 126, 0.2)",
                                fontSize: "11px"
                              }}
                            >
                              <div style={{ display: "flex", flexDirection: "column" }}>
                                <span style={{ fontFamily: "monospace", fontWeight: 700, color: "#241221" }}>{alloc.reference}</span>
                                <span style={{ fontSize: "10px", color: "#64748B" }}>{alloc.fundSource} • {new Date(alloc.allocationDate).toLocaleDateString("en-GB")}</span>
                              </div>
                              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                <span style={{ fontWeight: 800, color: "#059669", fontSize: "12px" }}>
                                  £{Number(alloc.allocatedAmount).toFixed(2)}
                                </span>
                                <span style={{ fontSize: "9px", fontWeight: 800, padding: "2px 6px", borderRadius: "9999px", backgroundColor: alloc.status === "DISTRIBUTED" ? "#ECFDF5" : "#FEF3C7", color: alloc.status === "DISTRIBUTED" ? "#065F46" : "#92400E" }}>
                                  {alloc.status}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Admin Review Feedback */}
                    {selectedAssistanceDetail.reviewNotes && (
                      <div style={{ marginBottom: "16px", padding: "12px", borderRadius: "10px", backgroundColor: "#EFF6FF", border: "1px solid #BFDBFE" }}>
                        <span style={{ color: "#1E40AF", fontSize: "11px", fontWeight: 800, textTransform: "uppercase" }}>
                          {t("lbl_admin_feedback", "Admin Review Notes & Feedback:")}
                        </span>
                        <p style={{ margin: "4px 0 0 0", fontSize: "12px", color: "#1E3A8A", lineHeight: "1.5" }}>
                          {selectedAssistanceDetail.reviewNotes}
                        </p>
                      </div>
                    )}

                    <div style={{ display: "flex", gap: "10px" }}>
                      <button
                        type="button"
                        onClick={() => setSelectedAssistanceDetail(null)}
                        style={{
                          flex: 1,
                          padding: "9px",
                          borderRadius: "10px",
                          border: "1px solid #CBD5E1",
                          backgroundColor: "#ffffff",
                          fontSize: "12px",
                          fontWeight: 700,
                          color: "#64748B",
                          cursor: "pointer"
                        }}
                      >
                        {t("btn_close", "Close")}
                      </button>
                      {!selectedAssistanceDetail.isAppliedRequest && (
                        <button
                          type="button"
                          onClick={() => downloadAwardLetterPDF(selectedAssistanceDetail, beneficiaryUser)}
                          className="btn-gradient-magenta"
                          style={{ flex: 1, padding: "9px", fontSize: "12px" }}
                        >
                          <Download size={14} />
                          <span>{t("btn_download_statement", "Download Statement")}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 6: ADVOCATE COMMUNICATION & MULTILINGUAL MESSAGING                    */}
          {/* Meets all specifications:                                                 */}
          {/* - View assigned advocate details                                          */}
          {/* - Send text messages                                                      */}
          {/* - Receive messages                                                        */}
          {/* - View previous conversations (multi-thread archive)                      */}
          {/* - Send and receive voice messages (record & playable audio waveform)      */}
          {/* - Automatic language detection & message translation                      */}
          {/* ========================================================================= */}
          {activeTab === "messages" && (
            <div
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                flex: 1,
                minHeight: 0,
                overflow: "hidden"
              }}
            >
              {/* 1. Assigned Advocate Overview Header Strip */}
              <div
                className="beneficiary-card"
                style={{
                  padding: "12px 18px",
                  background: "linear-gradient(135deg, #FFF5F9 0%, #FFFFFF 100%)",
                  border: "1px solid rgba(230, 18, 126, 0.2)",
                  flexShrink: 0
                }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                    <div style={{ position: "relative" }}>
                      <div
                        style={{
                          width: "48px",
                          height: "48px",
                          borderRadius: "14px",
                          background: "linear-gradient(135deg, #E6127E 0%, #FF5FA0 100%)",
                          color: "#ffffff",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: 900,
                          fontSize: "18px",
                          boxShadow: "0 4px 14px rgba(230, 18, 126, 0.3)"
                        }}
                      >
                        AP
                      </div>
                      <span
                        style={{
                          position: "absolute",
                          bottom: "-2px",
                          right: "-2px",
                          width: "14px",
                          height: "14px",
                          borderRadius: "50%",
                          backgroundColor: "#10B981",
                          border: "2px solid #ffffff"
                        }}
                        title="Online & Available"
                      />
                    </div>

                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        <h2 style={{ fontSize: "17px", fontWeight: 800, color: "#241221", margin: 0 }}>
                          {translateAdvocateName(assignedAdvocate.name, selectedLanguage)}
                        </h2>
                        <span
                          style={{
                            padding: "2px 8px",
                            borderRadius: "9999px",
                            fontSize: "10px",
                            fontWeight: 800,
                            backgroundColor: "#ECFDF5",
                            color: "#065F46",
                            border: "1px solid #A7F3D0"
                          }}
                        >
                          ● {assignedAdvocate.status}
                        </span>
                        <span
                          style={{
                            padding: "2px 8px",
                            borderRadius: "9999px",
                            fontSize: "10px",
                            fontWeight: 700,
                            backgroundColor: "#FCE8F3",
                            color: "#B80C64"
                          }}
                        >
                          Badge: {assignedAdvocate.badgeNumber}
                        </span>
                        <span
                          style={{
                            fontSize: "11px",
                            color: "#10B981",
                            fontWeight: 700,
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "3px"
                          }}
                        >
                          ⚡ {assignedAdvocate.responseTime}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                    <a
                      href={`tel:${assignedAdvocate.phone}`}
                      style={{
                        padding: "7px 12px",
                        borderRadius: "8px",
                        backgroundColor: "#ffffff",
                        border: "1px solid rgba(230, 18, 126, 0.25)",
                        color: "#E6127E",
                        fontSize: "12px",
                        fontWeight: 700,
                        textDecoration: "none",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px"
                      }}
                    >
                      <PhoneCall size={13} />
                      <span>{t("btn_call_advocate", "Call Advocate")}</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => setShowAdvocateProfileModal(true)}
                      className="btn-gradient-magenta"
                      style={{ padding: "7px 12px", fontSize: "12px" }}
                    >
                      <User size={13} />
                      <span>{t("btn_view_advocate_profile", "View Full Advocate Profile")}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 2. Multilingual Communication & Real-Time Translation Bar */}
              <div
                className="beneficiary-card"
                style={{
                  padding: "10px 18px",
                  backgroundColor: "#F8FAFC",
                  border: "1px solid #E2E8F0",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "10px",
                  flexShrink: 0
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div style={{ width: "28px", height: "28px", borderRadius: "8px", backgroundColor: "#EFF6FF", color: "#2563EB", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Globe size={15} />
                  </div>
                  <div>
                    <div style={{ fontSize: "12px", fontWeight: 800, color: "#1E293B", display: "flex", alignItems: "center", gap: "6px" }}>
                      <span>{t("translation_banner_title", "Automated Language Detection & Real-Time Translation")}</span>
                      <span style={{ fontSize: "10px", fontWeight: 700, padding: "1px 6px", borderRadius: "9999px", backgroundColor: "#ECFDF5", color: "#065F46" }}>
                        ACTIVE
                      </span>
                    </div>
                    <div style={{ fontSize: "11px", color: "#64748B" }}>
                      {t("translation_banner_sub", "Write in your native language. Messages are automatically detected and translated for your advocate.")}
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <label style={{ fontSize: "11.5px", fontWeight: 700, color: "#475569" }}>
                      {t("translate_into", "Translate into:")}
                    </label>
                    <select
                      value={chatTranslationTarget}
                      onChange={(e) => handleTranslateThread(e.target.value)}
                      style={{
                        padding: "4px 8px",
                        borderRadius: "6px",
                        border: "1px solid #CBD5E1",
                        fontSize: "12px",
                        fontWeight: 600,
                        backgroundColor: "#ffffff",
                        color: "#1E293B",
                        outline: "none",
                        cursor: "pointer"
                      }}
                    >
                      <option value="en">English (UK)</option>
                      <option value="ml">മലയാളം (Malayalam)</option>
                      <option value="hi">हिन्दी (Hindi)</option>
                      <option value="ta">தமிழ் (Tamil)</option>
                      <option value="ar">العربية (Arabic)</option>
                      <option value="gu">ગુજરાતી (Gujarati)</option>
                      <option value="ur">اردو (Urdu)</option>
                      <option value="pa">ਪੰਜਾਬੀ (Punjabi)</option>
                      <option value="bn">বাংলা (Bengali)</option>
                      <option value="so">Af-Soomaali (Somali)</option>
                      <option value="pl">Polski (Polish)</option>
                      <option value="fr">Français (French)</option>
                      <option value="es">Español (Spanish)</option>
                    </select>
                  </div>

                  <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11.5px", fontWeight: 700, color: "#475569", cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={autoTranslateEnabled}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setAutoTranslateEnabled(checked);
                        if (checked && chatTranslationTarget !== "en") {
                          handleTranslateThread(chatTranslationTarget);
                        } else if (!checked) {
                          setTranslatedMessages({});
                        }
                      }}
                      style={{ accentColor: "#E6127E" }}
                    />
                    <span>{t("auto_translate", "Auto-Translate")}</span>
                  </label>

                  {isTranslatingThread && (
                    <span style={{ fontSize: "11px", color: "#E6127E", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "5px", padding: "3px 7px", borderRadius: "6px", backgroundColor: "#FCE8F3" }}>
                      <RefreshCw size={11} className="animate-spin text-magenta" />
                      <span>Translating thread into {LANGUAGE_LABELS[chatTranslationTarget] || chatTranslationTarget}...</span>
                    </span>
                  )}
                </div>
              </div>

              {/* 3. Main Communication Workspace: Previous Conversations (Threads) + Live Chat Panel */}
              <div className="beneficiary-messages-workspace">
                {/* Left Column: Previous Conversations / Thread Archive */}
                <div
                  className="beneficiary-card"
                  style={{
                    padding: "14px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                    height: "100%",
                    minHeight: 0,
                    overflow: "hidden"
                  }}
                >
                  <div style={{ flexShrink: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ fontSize: "13px", fontWeight: 800, color: "#241221", display: "flex", alignItems: "center", gap: "6px" }}>
                        <MessagesSquare size={16} style={{ color: "#E6127E" }} />
                        <span>{t("threads_title", "Conversations & Casework Threads")}</span>
                      </div>
                      <span style={{ fontSize: "10px", fontWeight: 800, padding: "1px 6px", borderRadius: "6px", backgroundColor: "#FCE8F3", color: "#B80C64" }}>
                        {conversationThreads.length} Total
                      </span>
                    </div>

                    <p style={{ fontSize: "11px", color: "#8E7287", margin: "4px 0 0 0" }}>
                      {t("conversations_sub", "Switch between active casework discussions and previous resolved assistance records.")}
                    </p>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "8px", flex: 1, minHeight: 0, overflowY: "auto", paddingRight: "4px" }}>
                    {conversationThreads.map((thread) => {
                      const isSelected = activeConversationId === thread.id;
                      return (
                        <div
                          key={thread.id}
                          onClick={() => setActiveConversationId(thread.id)}
                          style={{
                            padding: "12px 14px",
                            borderRadius: "12px",
                            backgroundColor: isSelected ? "#FFF5F9" : "#F8FAFC",
                            border: isSelected ? "1.5px solid #E6127E" : "1px solid #E2E8F0",
                            cursor: "pointer",
                            transition: "all 0.15s ease",
                            flexShrink: 0
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
                            <span
                              style={{
                                fontSize: "10px",
                                fontWeight: 800,
                                padding: "1px 6px",
                                borderRadius: "4px",
                                backgroundColor: thread.statusBg,
                                color: thread.statusColor
                              }}
                            >
                              {thread.status}
                            </span>
                            <span style={{ fontSize: "10px", color: "#94A3B8" }}>
                              {thread.lastMessageTime}
                            </span>
                          </div>

                          <div style={{ fontSize: "12.5px", fontWeight: 800, color: isSelected ? "#E6127E" : "#241221" }}>
                            {thread.title}
                          </div>

                          <div style={{ fontSize: "11px", color: "#64748B", marginTop: "4px", lineHeight: "1.4" }}>
                            {thread.topic}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Helpline Note */}
                  <div
                    style={{
                      marginTop: "auto",
                      flexShrink: 0,
                      padding: "10px 12px",
                      borderRadius: "10px",
                      backgroundColor: "#FBF7F9",
                      border: "1px solid rgba(230, 18, 126, 0.1)",
                      fontSize: "11px",
                      color: "#6A5364"
                    }}
                  >
                    <div style={{ fontWeight: 800, color: "#241221", marginBottom: "2px" }}>
                      {t("urgent_emergency_title", "Urgent Emergency Casework?")}
                    </div>
                    {t("urgent_emergency_desc", "If your energy supply is disconnected or you require urgent crisis shelter, call the Trust duty desk immediately on 0116 254 5168.")}
                  </div>
                </div>

                {/* Right Column: Active Chat Viewport (Text + Voice + Translation) */}
                <div
                  className="beneficiary-card"
                  style={{
                    padding: "0",
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                    height: "100%",
                    minHeight: 0,
                    flex: 1
                  }}
                >
                  {/* Thread Header Bar */}
                  <div
                    style={{
                      padding: "12px 18px",
                      borderBottom: "1px solid rgba(230, 18, 126, 0.12)",
                      backgroundColor: "#FFF5F9",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: "10px",
                      flexShrink: 0
                    }}
                  >
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span style={{ fontSize: "13.5px", fontWeight: 800, color: "#241221" }}>
                          {conversationThreads.find((t) => t.id === activeConversationId)?.title}
                        </span>
                        <span style={{ fontSize: "10.5px", fontWeight: 800, color: "#B80C64", backgroundColor: "#FCE8F3", padding: "1px 6px", borderRadius: "6px" }}>
                          Ref: {beneficiaryUser.referenceId}
                        </span>
                      </div>
                      <div style={{ fontSize: "11px", color: "#8E7287", marginTop: "2px" }}>
                        {t("direct_caseworker", "Direct Caseworker:")} <strong>{assignedAdvocate.name}</strong> • 🔒 {t("gdpr_encrypted", "UK GDPR 256-Bit Encrypted")}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowAdvocateProfileModal(true)}
                      style={{
                        padding: "5px 10px",
                        borderRadius: "8px",
                        backgroundColor: "#ffffff",
                        border: "1px solid rgba(230, 18, 126, 0.2)",
                        color: "#E6127E",
                        fontSize: "11px",
                        fontWeight: 700,
                        cursor: "pointer"
                      }}
                    >
                      {t("advocate_info_btn", "Advocate Info & Direct Line →")}
                    </button>
                  </div>

                  {/* Messages Feed Viewport */}
                  <div
                    ref={messagesContainerRef}
                    onScroll={handleMessagesScroll}
                    style={{
                      flex: 1,
                      minHeight: 0,
                      padding: "16px 20px",
                      overflowY: "auto",
                      display: "flex",
                      flexDirection: "column",
                      gap: "16px",
                      backgroundColor: "#FAF7F9"
                    }}
                  >
                    {/* Security Notice */}
                    <div style={{ textAlign: "center", margin: "4px 0" }}>
                      <span
                        style={{
                          fontSize: "10.5px",
                          fontWeight: 700,
                          padding: "3px 10px",
                          borderRadius: "9999px",
                          backgroundColor: "#F1F5F9",
                          color: "#64748B",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px"
                        }}
                      >
                        🔒 {t("encrypted_banner", "Messages in this thread are confidential, encrypted, and certified under UK Charity Law.")}
                      </span>
                    </div>

                    {(chatThreads[activeConversationId] || []).length === 0 ? (
                      <div style={{ padding: "48px 24px", textAlign: "center", color: "#64748B", margin: "auto 0" }}>
                        <div style={{ width: "48px", height: "48px", borderRadius: "50%", backgroundColor: "#FCE8F3", color: "#E6127E", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
                          <MessagesSquare size={24} />
                        </div>
                        <div style={{ fontSize: "14px", fontWeight: 700, color: "#241221", marginBottom: "4px" }}>
                          {t("no_messages_yet", "No messages yet")}
                        </div>
                        <div style={{ fontSize: "12px", maxWidth: "340px", margin: "0 auto", color: "#6A5364" }}>
                          {t("no_messages_sub", "Send a text or voice note below to start communicating directly with your assigned advocate and casework team.")}
                        </div>
                      </div>
                    ) : (
                      (chatThreads[activeConversationId] || []).map((msg: any) => {
                        const isUser = msg.sender === "beneficiary";
                        const targetLang = chatTranslationTarget;
                        const targetLangLabel = LANGUAGE_LABELS[targetLang] || targetLang;

                        // Check translation cache for current target language
                        const cachedTrans = (targetLang !== "en" && translationsCache[msg.id]?.[targetLang])
                          ? translationsCache[msg.id][targetLang]
                          : null;

                        // Fallback to backend pre-translated text if target matches
                        const backendTrans = (targetLang !== "en" && msg.translatedLanguage === targetLang && msg.translationText)
                          ? msg.translationText
                          : null;

                        const effectiveTranslation = cachedTrans || backendTrans;
                        const hasTranslation = !!effectiveTranslation && effectiveTranslation.trim().toLowerCase() !== (msg.text || "").trim().toLowerCase();

                        // Active translation display
                        const isShowingTranslation = !!translatedMessages[msg.id] && hasTranslation;
                        const isTranslatingThis = !!translatingMsgIds[msg.id];

                        const displayText = isShowingTranslation ? effectiveTranslation : msg.text;
                        const showToggleOption = !!(msg.text || msg.voiceTranscript);
                        const toggleBtnLabel = isShowingTranslation
                          ? (isUser ? t("lbl_show_original", "Show Original Message") : t("lbl_show_orig_en", "Show Original (English)"))
                          : (targetLang !== "en" ? `${t("btn_translate_into", "Translate into")} ${targetLangLabel}` : t("btn_translate_msg", "Translate Message"));

                        return (
                          <div
                            key={msg.id}
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              alignItems: isUser ? "flex-end" : "flex-start",
                              maxWidth: "85%",
                              alignSelf: isUser ? "flex-end" : "flex-start"
                            }}
                          >
                          {/* Sender Metadata & Automatic Language Detection */}
                          <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "10.5px", color: "#8E7287", marginBottom: "3px" }}>
                            <span>{msg.name}</span>
                            <span>•</span>
                            <span>{msg.time}</span>
                            {msg.detectedLanguage && (
                              <>
                                <span>•</span>
                                <span style={{ color: "#2563EB", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "2px" }}>
                                  <Globe size={11} />
                                  <span>{msg.detectedLanguage}</span>
                                </span>
                              </>
                            )}
                          </div>

                          {/* Message Body: Text or Voice */}
                          {msg.type === "voice" ? (
                            /* VOICE MESSAGE BUBBLE */
                            <div
                              style={{
                                padding: "12px 16px",
                                borderRadius: isUser ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                                backgroundColor: isUser ? "#E6127E" : "#ffffff",
                                color: isUser ? "#ffffff" : "#241221",
                                boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
                                border: isUser ? "none" : "1px solid rgba(230, 18, 126, 0.15)",
                                minWidth: "260px"
                              }}
                            >
                              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                <button
                                  type="button"
                                  onClick={() => handleTogglePlayVoice(msg.id, msg.audioUrl)}
                                  style={{
                                    width: "36px",
                                    height: "36px",
                                    borderRadius: "50%",
                                    backgroundColor: isUser ? "#ffffff" : "#E6127E",
                                    color: isUser ? "#E6127E" : "#ffffff",
                                    border: "none",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    cursor: "pointer",
                                    flexShrink: 0
                                  }}
                                  title="Play Voice Note"
                                >
                                  {voicePlayingId === msg.id ? <Pause size={16} /> : <Play size={16} style={{ marginLeft: "2px" }} />}
                                </button>

                                {/* Sound Waveform Simulation */}
                                <div style={{ flex: 1 }}>
                                  <div style={{ display: "flex", alignItems: "center", gap: "3px", height: "24px" }}>
                                    {[12, 20, 8, 24, 16, 28, 14, 22, 10, 18, 26, 12, 16, 22, 14].map((h, i) => (
                                      <span
                                        key={i}
                                        style={{
                                          width: "3px",
                                          height: voicePlayingId === msg.id ? `${Math.max(6, (h * (i % 2 === 0 ? 1.2 : 0.8)))}px` : `${h}px`,
                                          backgroundColor: isUser ? "rgba(255,255,255,0.7)" : "#E6127E",
                                          borderRadius: "2px",
                                          transition: "height 0.2s ease"
                                        }}
                                      />
                                    ))}
                                  </div>

                                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "2px", fontSize: "10px", color: isUser ? "rgba(255,255,255,0.85)" : "#8E7287" }}>
                                    <span>{voicePlayingId === msg.id ? t("lbl_playing_audio", "Playing audio...") : t("lbl_voice_message", "Voice Message")}</span>
                                    <span>{msg.voiceDuration || "Audio"}</span>
                                  </div>
                                </div>
                              </div>

                              {/* Voice Message Transcript Toggle - only if real transcript exists */}
                              {msg.voiceTranscript && (
                                <div style={{ marginTop: "8px", paddingTop: "8px", borderTop: isUser ? "1px solid rgba(255,255,255,0.2)" : "1px solid #F1F5F9" }}>
                                  <div style={{ fontSize: "11px", fontStyle: "italic", lineHeight: "1.4", color: isUser ? "rgba(255,255,255,0.95)" : "#475569" }}>
                                    "{isShowingTranslation && effectiveTranslation ? effectiveTranslation : msg.voiceTranscript}"
                                  </div>

                                  {/* Translation for Voice Transcript */}
                                  <button
                                    type="button"
                                    onClick={() => handleToggleTranslate(msg.id)}
                                    disabled={isTranslatingThis}
                                    style={{
                                      background: "none",
                                      border: "none",
                                      color: isUser ? "#ffffff" : "#E6127E",
                                      fontSize: "10px",
                                      fontWeight: 800,
                                      cursor: isTranslatingThis ? "wait" : "pointer",
                                      marginTop: "4px",
                                      padding: "0",
                                      textDecoration: "underline",
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: "3px"
                                    }}
                                  >
                                    {isTranslatingThis ? (
                                      <>
                                        <RefreshCw size={11} className="animate-spin" />
                                        <span>{t("lbl_translating", "Translating...")}</span>
                                      </>
                                    ) : (
                                      <>
                                        <Languages size={11} />
                                        <span>{isShowingTranslation ? t("lbl_show_orig_transcript", "Show Original Audio Transcript") : (targetLang !== "en" ? `${t("lbl_translate_transcript", "Translate Audio Transcript")} into ${targetLangLabel}` : t("lbl_translate_transcript", "Translate Audio Transcript"))}</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              )}
                            </div>
                          ) : (
                            /* REGULAR TEXT & ATTACHMENT MESSAGE BUBBLE */
                            <div
                              style={{
                                padding: "12px 16px",
                                borderRadius: isUser ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                                backgroundColor: isUser ? "#E6127E" : "#ffffff",
                                color: isUser ? "#ffffff" : "#241221",
                                fontSize: "13px",
                                lineHeight: "1.55",
                                boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
                                border: isUser ? "none" : "1px solid rgba(230, 18, 126, 0.12)"
                              }}
                            >
                              {displayText && <div>{displayText}</div>}

                              {/* Render real attachment if present */}
                              {msg.attachment && (
                                <div style={{ marginTop: displayText ? "8px" : "0" }}>
                                  {msg.attachment.type?.startsWith("image/") || msg.attachment.url?.startsWith("data:image/") ? (
                                    <div style={{ borderRadius: "10px", overflow: "hidden", border: isUser ? "1px solid rgba(255,255,255,0.3)" : "1px solid #E2E8F0", maxWidth: "280px" }}>
                                      <a href={msg.attachment.url} target="_blank" rel="noopener noreferrer">
                                        <img src={msg.attachment.url} alt={msg.attachment.name} style={{ width: "100%", maxHeight: "200px", objectFit: "cover", display: "block" }} />
                                      </a>
                                      <div style={{ padding: "6px 10px", backgroundColor: isUser ? "rgba(0,0,0,0.15)" : "#F8FAFC", display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "11px" }}>
                                        <span style={{ textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap", maxWidth: "160px" }}>{msg.attachment.name}</span>
                                        <a href={msg.attachment.url} download={msg.attachment.name} style={{ color: isUser ? "#ffffff" : "#E6127E", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "3px", textDecoration: "none" }}>
                                          <Download size={12} /> Save
                                        </a>
                                      </div>
                                    </div>
                                  ) : (
                                    <div style={{
                                      padding: "8px 12px",
                                      borderRadius: "10px",
                                      backgroundColor: isUser ? "rgba(255,255,255,0.15)" : "#F8FAFC",
                                      border: isUser ? "1px solid rgba(255,255,255,0.3)" : "1px solid #E2E8F0",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "space-between",
                                      gap: "10px",
                                      minWidth: "220px"
                                    }}>
                                      <div style={{ display: "flex", alignItems: "center", gap: "8px", overflow: "hidden" }}>
                                        <div style={{ width: "28px", height: "28px", borderRadius: "6px", backgroundColor: isUser ? "rgba(255,255,255,0.2)" : "#FCE8F3", color: isUser ? "#ffffff" : "#E6127E", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                          <FileText size={15} />
                                        </div>
                                        <div style={{ overflow: "hidden" }}>
                                          <p style={{ margin: 0, fontSize: "11.5px", fontWeight: 700, textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap", maxWidth: "140px" }}>
                                            {msg.attachment.name}
                                          </p>
                                          <span style={{ fontSize: "10px", opacity: 0.8 }}>
                                            {formatBytes(msg.attachment.size)}
                                          </span>
                                        </div>
                                      </div>
                                      <a
                                        href={msg.attachment.url}
                                        download={msg.attachment.name}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{
                                          padding: "4px 8px",
                                          borderRadius: "6px",
                                          backgroundColor: isUser ? "#ffffff" : "#E6127E",
                                          color: isUser ? "#E6127E" : "#ffffff",
                                          fontSize: "11px",
                                          fontWeight: 700,
                                          display: "inline-flex",
                                          alignItems: "center",
                                          gap: "4px",
                                          textDecoration: "none",
                                          flexShrink: 0
                                        }}
                                      >
                                        <Download size={12} />
                                        <span>{t("btn_save", "Save")}</span>
                                      </a>
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* Message Translation Action Pill */}
                              {showToggleOption && displayText && (
                                <div style={{ marginTop: "6px", paddingTop: "6px", borderTop: isUser ? "1px solid rgba(255,255,255,0.2)" : "1px solid #F1F5F9", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "6px" }}>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleTranslate(msg.id)}
                                    disabled={isTranslatingThis}
                                    style={{
                                      background: "none",
                                      border: "none",
                                      color: isUser ? "#ffffff" : "#E6127E",
                                      fontSize: "10.5px",
                                      fontWeight: 800,
                                      cursor: isTranslatingThis ? "wait" : "pointer",
                                      padding: "0",
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: "4px"
                                    }}
                                  >
                                    {isTranslatingThis ? (
                                      <>
                                        <RefreshCw size={11} className="animate-spin" />
                                        <span>{t("lbl_translating", "Translating...")}</span>
                                      </>
                                    ) : (
                                      <>
                                        <Languages size={11} />
                                        <span>{toggleBtnLabel}</span>
                                      </>
                                    )}
                                  </button>

                                  {isShowingTranslation && (
                                    <span style={{ fontSize: "9.5px", color: isUser ? "rgba(255,255,255,0.85)" : "#2563EB", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "3px" }}>
                                      <span>⚡ Translated to {targetLangLabel}</span>
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    }))}

                    {/* Caseworker Typing Indicator */}
                    {isCaseworkerTyping && (
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", alignSelf: "flex-start", padding: "8px 12px", borderRadius: "12px", backgroundColor: "#ffffff", border: "1px solid rgba(230, 18, 126, 0.1)" }}>
                        <div style={{ fontSize: "11px", fontWeight: 700, color: "#E6127E" }}>
                          {beneficiaryUser.caseWorker} is typing...
                        </div>
                        <div style={{ display: "flex", gap: "3px" }}>
                          <span style={{ width: "4px", height: "4px", borderRadius: "50%", backgroundColor: "#E6127E" }} />
                          <span style={{ width: "4px", height: "4px", borderRadius: "50%", backgroundColor: "#E6127E" }} />
                          <span style={{ width: "4px", height: "4px", borderRadius: "50%", backgroundColor: "#E6127E" }} />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Message Input & Voice Recording Toolbar */}
                  <div style={{ borderTop: "1px solid rgba(230, 18, 126, 0.12)", backgroundColor: "#ffffff", flexShrink: 0 }}>
                    {/* Attachment preview strip */}
                    {selectedAttachment && (
                      <div style={{ padding: "8px 16px", backgroundColor: "#FFF5F9", borderBottom: "1px solid rgba(230,18,126,0.15)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", overflow: "hidden" }}>
                          {selectedAttachment.type.startsWith("image/") ? (
                            <img src={selectedAttachment.url} alt="Attachment preview" style={{ width: "32px", height: "32px", objectFit: "cover", borderRadius: "6px" }} />
                          ) : (
                            <div style={{ width: "32px", height: "32px", borderRadius: "6px", backgroundColor: "#FCE8F3", color: "#E6127E", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                              <FileText size={16} />
                            </div>
                          )}
                          <div style={{ overflow: "hidden" }}>
                            <p style={{ margin: 0, fontSize: "12px", fontWeight: 700, color: "#1E293B", textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap", maxWidth: "260px" }}>
                              {selectedAttachment.name}
                            </p>
                            <span style={{ fontSize: "10px", color: "#64748B" }}>
                              {formatBytes(selectedAttachment.size)}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedAttachment(null)}
                          style={{ background: "none", border: "none", color: "#94A3B8", cursor: "pointer", padding: "4px" }}
                          title="Remove attachment"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    )}

                    {isRecordingVoice ? (
                      /* ACTIVE REAL VOICE RECORDING CONTROLS */
                      <div style={{ padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", backgroundColor: "#FFF5F9" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <span
                            style={{
                              width: "12px",
                              height: "12px",
                              borderRadius: "50%",
                              backgroundColor: "#EF4444",
                              boxShadow: "0 0 10px #EF4444"
                            }}
                          />
                          <div style={{ fontSize: "13px", fontWeight: 800, color: "#991B1B" }}>
                            Recording Voice Note... {Math.floor(recordingSeconds / 60)}:{recordingSeconds % 60 < 10 ? `0${recordingSeconds % 60}` : recordingSeconds % 60}
                          </div>
                          <span style={{ fontSize: "11px", color: "#64748B" }}>
                            (Speak clearly into your microphone)
                          </span>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <button
                            type="button"
                            onClick={handleCancelVoiceRecording}
                            style={{
                              padding: "6px 14px",
                              borderRadius: "8px",
                              border: "1px solid #CBD5E1",
                              backgroundColor: "#ffffff",
                              color: "#64748B",
                              fontSize: "12px",
                              fontWeight: 700,
                              cursor: "pointer"
                            }}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={handleStopAndSendVoiceMessage}
                            className="btn-gradient-magenta"
                            style={{ padding: "6px 16px", fontSize: "12px" }}
                          >
                            <Send size={13} />
                            <span>{t("btn_stop_send_voice", "Stop & Send Voice Note")}</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* REGULAR TEXT & VOICE INPUT BAR */
                      <form
                        onSubmit={handleSendMessage}
                        style={{ padding: "14px 20px", display: "flex", gap: "10px", alignItems: "center" }}
                      >
                        {/* Hidden file input */}
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileSelect}
                          accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt"
                          style={{ display: "none" }}
                        />

                        {/* Paperclip attachment button */}
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#8E7287",
                            cursor: "pointer",
                            padding: "6px"
                          }}
                          title="Attach document or bill"
                        >
                          <Paperclip size={18} />
                        </button>

                        <input
                          type="text"
                          value={messageText}
                          onChange={(e) => setMessageText(e.target.value)}
                          placeholder={t("chat_placeholder", `Type a confidential message to ${beneficiaryUser.caseWorker} (or write in your native language)...`)}
                          style={{
                            flex: 1,
                            padding: "10px 14px",
                            borderRadius: "12px",
                            border: "1px solid rgba(230, 18, 126, 0.2)",
                            fontSize: "13px",
                            outline: "none"
                          }}
                        />

                        {/* Record Voice Note Button */}
                        <button
                          type="button"
                          onClick={handleStartVoiceRecording}
                          style={{
                            padding: "10px 14px",
                            borderRadius: "12px",
                            backgroundColor: "#FFF5F9",
                            border: "1px solid rgba(230, 18, 126, 0.2)",
                            color: "#E6127E",
                            fontSize: "12px",
                            fontWeight: 700,
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px"
                          }}
                          title="Record and send voice message"
                        >
                          <Mic size={16} />
                          <span className="hidden sm:inline">{t("btn_voice_note", "Voice Note")}</span>
                        </button>

                        {/* Send Text Button */}
                        <button
                          type="submit"
                          disabled={!messageText.trim() && !selectedAttachment}
                          className="btn-gradient-magenta"
                          style={{ padding: "10px 18px", fontSize: "13px", opacity: (!messageText.trim() && !selectedAttachment) ? 0.5 : 1, cursor: (!messageText.trim() && !selectedAttachment) ? "not-allowed" : "pointer" }}
                        >
                          <Send size={15} />
                          <span>{t("btn_send", "Send")}</span>
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </div>

              {/* 4. Advocate Detailed Profile Modal */}
              {showAdvocateProfileModal && (
                <div
                  style={{
                    position: "fixed",
                    inset: 0,
                    backgroundColor: "rgba(36, 18, 33, 0.6)",
                    backdropFilter: "blur(4px)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 60,
                    padding: "16px"
                  }}
                  onClick={() => setShowAdvocateProfileModal(false)}
                >
                  <div
                    style={{
                      backgroundColor: "#ffffff",
                      borderRadius: "20px",
                      padding: "24px",
                      maxWidth: "520px",
                      width: "100%",
                      boxShadow: "0 20px 40px rgba(36, 18, 33, 0.2)"
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div
                          style={{
                            width: "50px",
                            height: "50px",
                            borderRadius: "16px",
                            background: "linear-gradient(135deg, #E6127E 0%, #FF5FA0 100%)",
                            color: "#ffffff",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontWeight: 900,
                            fontSize: "18px"
                          }}
                        >
                          AP
                        </div>
                        <div>
                          <h3 style={{ fontSize: "17px", fontWeight: 800, color: "#241221", margin: 0 }}>
                            {translateAdvocateName(assignedAdvocate.name, selectedLanguage)}
                          </h3>
                          <div style={{ fontSize: "12px", color: "#6A5364" }}>
                            {translateAdvocateName(assignedAdvocate.title, selectedLanguage)}
                          </div>
                          <div style={{ fontSize: "11px", color: "#10B981", fontWeight: 700, marginTop: "2px" }}>
                            ● {assignedAdvocate.status}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowAdvocateProfileModal(false)}
                        style={{ background: "none", border: "none", color: "#8E7287", cursor: "pointer", padding: "4px" }}
                      >
                        <X size={20} />
                      </button>
                    </div>

                    <div
                      style={{
                        padding: "14px",
                        borderRadius: "12px",
                        backgroundColor: "#FBF7F9",
                        border: "1px solid rgba(230, 18, 126, 0.1)",
                        fontSize: "12px",
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px",
                        marginBottom: "16px"
                      }}
                    >
                      <div>
                        <strong style={{ color: "#241221" }}>{t("lbl_credentials", "Professional Credentials:")}</strong>
                        <div style={{ color: "#475569", marginTop: "2px" }}>{assignedAdvocate.credentials}</div>
                      </div>
                      <div>
                        <strong style={{ color: "#241221" }}>{t("lbl_badge_id", "Advocate Badge ID:")}</strong>
                        <div style={{ color: "#475569", marginTop: "2px", fontFamily: "monospace" }}>{assignedAdvocate.badgeNumber}</div>
                      </div>
                      <div>
                        <strong style={{ color: "#241221" }}>{t("direct_helpline_label", "Direct Helpline:")}</strong>
                        <div style={{ color: "#E6127E", fontWeight: 700, marginTop: "2px" }}>{assignedAdvocate.phone} ext. {assignedAdvocate.ext}</div>
                      </div>
                      <div>
                        <strong style={{ color: "#241221" }}>{t("lbl_office_hours", "Office Hours:")}</strong>
                        <div style={{ color: "#475569", marginTop: "2px" }}>{assignedAdvocate.hours}</div>
                      </div>
                      <div>
                        <strong style={{ color: "#241221" }}>{t("lbl_office_loc", "Physical Office Location:")}</strong>
                        <div style={{ color: "#475569", marginTop: "2px" }}>{assignedAdvocate.officeLocation}</div>
                      </div>
                      <div>
                        <strong style={{ color: "#241221" }}>{t("lbl_casework_languages", "Casework Languages:")}</strong>
                        <div style={{ color: "#475569", marginTop: "2px" }}>{assignedAdvocate.languages.join(", ")}</div>
                      </div>
                    </div>

                    <div style={{ marginBottom: "16px" }}>
                      <span style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", color: "#8E7287" }}>
                        {t("lbl_advocate_bio", "Advocate Background")}
                      </span>
                      <p style={{ fontSize: "12px", color: "#475569", lineHeight: "1.5", margin: "4px 0 0 0" }}>
                        {assignedAdvocate.bio}
                      </p>
                    </div>

                    <div style={{ display: "flex", gap: "10px" }}>
                      <button
                        type="button"
                        onClick={() => setShowAdvocateProfileModal(false)}
                        style={{
                          flex: 1,
                          padding: "10px",
                          borderRadius: "10px",
                          border: "1px solid #CBD5E1",
                          backgroundColor: "#ffffff",
                          fontSize: "12px",
                          fontWeight: 700,
                          color: "#64748B",
                          cursor: "pointer"
                        }}
                      >
                        Close
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          alert(`Requesting 1-on-1 Casework Consultation with ${beneficiaryUser.caseWorker} at the Leicester Care Hub. You will receive an SMS confirmation.`);
                          setShowAdvocateProfileModal(false);
                        }}
                        className="btn-gradient-magenta"
                        style={{ flex: 1, padding: "10px", fontSize: "12px" }}
                      >
                        <span>{t("btn_book_appointment", "Book Appointment")}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 7: NOTIFICATIONS                                                      */}
          {/* ========================================================================= */}
          {activeTab === "notifications" && (
            <div className="beneficiary-card" style={{ width: "100%" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px", flexWrap: "wrap", gap: "10px" }}>
                <div>
                  <h2 style={{ fontSize: "18px", fontWeight: 800, color: "#241221", margin: 0 }}>
                    {t("notifications_title", "Notifications & Alerts")}
                  </h2>
                  <p style={{ fontSize: "12px", color: "#8E7287", margin: "2px 0 0 0" }}>
                    {t("notifications_subtitle", "Updates regarding grants, upcoming reviews, and communications.")}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#E6127E",
                    fontSize: "12px",
                    fontWeight: 700,
                    cursor: "pointer"
                  }}
                >
                  {t("btn_mark_all_read", "Mark all as read")}
                </button>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {notifications.length === 0 ? (
                  <div style={{ padding: "48px 24px", textAlign: "center", color: "#64748B", backgroundColor: "#FBF7F9", borderRadius: "16px", border: "1px dashed #CBD5E1" }}>
                    <div style={{ width: "48px", height: "48px", borderRadius: "50%", backgroundColor: "#FCE8F3", color: "#E6127E", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
                      <Bell size={24} />
                    </div>
                    <div style={{ fontSize: "14px", fontWeight: 800, color: "#241221", marginBottom: "4px" }}>
                      {t("no_notifications", "No new notifications")}
                    </div>
                    <div style={{ fontSize: "12px", maxWidth: "360px", margin: "0 auto", color: "#6A5364" }}>
                      {t("no_notifications_sub", "You have no active alerts. Verified updates regarding your emergency grants, applications, and caseworker messages will appear here in real-time.")}
                    </div>
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      style={{
                        padding: "14px 16px",
                        borderRadius: "12px",
                        backgroundColor: notif.unread ? "#FFF5F9" : "#FBF7F9",
                        border: notif.unread ? "1px solid rgba(230, 18, 126, 0.25)" : "1px solid #F1F5F9",
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        gap: "12px"
                      }}
                    >
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <span style={{ fontSize: "13px", fontWeight: 800, color: notif.unread ? "#E6127E" : "#241221" }}>
                            {translateNotificationTitle(notif.title, selectedLanguage)}
                          </span>
                          <span
                            style={{
                              fontSize: "10px",
                              fontWeight: 700,
                              padding: "2px 8px",
                              borderRadius: "6px",
                              backgroundColor: notif.tag === "Cancelled" || notif.tag === "Declined" ? "#FEF2F2" : notif.tag === "Approved" ? "#ECFDF5" : "#FCE8F3",
                              color: notif.tag === "Cancelled" || notif.tag === "Declined" ? "#DC2626" : notif.tag === "Approved" ? "#059669" : "#B80C64"
                            }}
                          >
                            {translateStatus(notif.tag, selectedLanguage)}
                          </span>
                        </div>
                        <p style={{ fontSize: "12px", color: "#475569", margin: "4px 0 0 0", lineHeight: "1.5" }}>
                          {translateNotificationBody(notif.body, selectedLanguage)}
                        </p>
                        <div style={{ fontSize: "10px", color: "#8E7287", marginTop: "4px" }}>
                          {translateDate(notif.time, selectedLanguage)}
                        </div>
                      </div>

                      {notif.unread && (
                        <span style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#E6127E", marginTop: "4px", flexShrink: 0 }} />
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 8: LANGUAGE SETTINGS                                                  */}
          {/* ========================================================================= */}
          {activeTab === "language" && (
            <div className="beneficiary-card" style={{ width: "100%" }}>
              <h2 style={{ fontSize: "18px", fontWeight: 800, color: "#241221", margin: "0 0 4px 0" }}>
                {t("lang_settings_title", "Language Settings & Interpreter Preferences")}
              </h2>
              <p style={{ fontSize: "12px", color: "#8E7287", margin: "0 0 20px 0" }}>
                {t("lang_settings_subtitle", "Select your preferred language. The Zinthiya Trust provides accredited translation for all correspondence, meetings, and messaging.")}
              </p>

              {languageSavedToast && (
                <div style={{ padding: "10px 14px", borderRadius: "10px", backgroundColor: "#ECFDF5", border: "1px solid #A7F3D0", color: "#065F46", fontSize: "12px", fontWeight: 700, marginBottom: "16px", display: "flex", alignItems: "center", gap: "6px" }}>
                  <Check size={16} />
                  <span>{t("toast_lang_saved", "Language preferences updated successfully.")}</span>
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px", marginBottom: "24px" }}>
                {BENEFICIARY_LANGUAGES.map((lang) => {
                  const isChosen = selectedLanguage === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        setSelectedLanguage(lang.code);
                        if (typeof window !== "undefined") {
                          localStorage.setItem("beneficiary_language", lang.code);
                        }
                        setLanguageSavedToast(true);
                        setTimeout(() => setLanguageSavedToast(false), 3000);
                      }}
                      style={{
                        padding: "14px",
                        borderRadius: "12px",
                        textAlign: lang.dir === "rtl" ? "right" : "left",
                        backgroundColor: isChosen ? "#FFF5F9" : "#FBF7F9",
                        border: isChosen ? "2px solid #E6127E" : "1px solid #E2E8F0",
                        cursor: "pointer",
                        transition: "all 0.15s ease",
                        boxShadow: isChosen ? "0 4px 12px rgba(230, 18, 126, 0.15)" : "none"
                      }}
                    >
                      <div style={{ fontSize: "15px", fontWeight: 800, color: isChosen ? "#E6127E" : "#241221" }}>
                        {lang.label}
                      </div>
                      <div style={{ fontSize: "11px", color: "#8E7287", marginTop: "2px" }}>
                        {lang.sub}
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    localStorage.setItem("beneficiary_language", selectedLanguage);
                  }
                  setLanguageSavedToast(true);
                  setTimeout(() => setLanguageSavedToast(false), 3000);
                }}
                className="btn-gradient-magenta"
                style={{ padding: "8px 18px", fontSize: "13px" }}
              >
                <span>{t("btn_save_language", "Save Language Selection")}</span>
              </button>
            </div>
          )}

        </main>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(36, 18, 33, 0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 60,
            padding: "16px"
          }}
          onClick={() => setShowLogoutModal(false)}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "20px",
              padding: "24px",
              maxWidth: "380px",
              width: "100%",
              boxShadow: "0 20px 40px rgba(36, 18, 33, 0.2)",
              textAlign: "center"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                backgroundColor: "#FEF2F2",
                color: "#DC2626",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: "16px"
              }}
            >
              <LogOut size={22} />
            </div>

            <h3 style={{ fontSize: "17px", fontWeight: 800, color: "#241221", margin: "0 0 6px 0" }}>
              {t("modal_logout_title", "Sign Out of Beneficiary Portal?")}
            </h3>
            <p style={{ fontSize: "12px", color: "#8E7287", margin: "0 0 20px 0", lineHeight: "1.5" }}>
              {t("modal_logout_desc", "You can sign back in anytime using your registered credentials or caseworker access link.")}
            </p>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                type="button"
                onClick={() => setShowLogoutModal(false)}
                style={{
                  flex: 1,
                  padding: "10px",
                  borderRadius: "10px",
                  border: "1px solid #E2E8F0",
                  backgroundColor: "#ffffff",
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "#64748B",
                  cursor: "pointer"
                }}
              >
                {t("btn_cancel", "Cancel")}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                style={{
                  flex: 1,
                  padding: "10px",
                  borderRadius: "10px",
                  border: "none",
                  backgroundColor: "#DC2626",
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "#ffffff",
                  cursor: "pointer"
                }}
              >
                {t("btn_logout", "Yes, Sign Out")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Support Request Modal */}
      {showRequestModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(36, 18, 33, 0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 60,
            padding: "16px"
          }}
          onClick={() => setShowRequestModal(false)}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "20px",
              padding: "24px",
              maxWidth: "480px",
              maxHeight: "92vh",
              overflowY: "auto",
              width: "100%",
              boxShadow: "0 20px 40px rgba(36, 18, 33, 0.2)"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
              <h3 style={{ fontSize: "16px", fontWeight: 800, color: "#241221", margin: 0 }}>
                {t("modal_request_title", "Request Support or Emergency Assistance")}
              </h3>
              <button
                type="button"
                onClick={() => { setShowRequestModal(false); setRequestDocuments([]); }}
                style={{ background: "none", border: "none", color: "#8E7287", cursor: "pointer" }}
              >
                <X size={18} />
              </button>
            </div>

            <p style={{ fontSize: "12px", color: "#64748B", margin: "0 0 16px 0" }}>
              {t("modal_request_sub", "Your request goes directly to assigned caseworker")} <strong>{translateAdvocateName(beneficiaryUser.caseWorker, selectedLanguage)}</strong>.
            </p>

            <form
              onSubmit={handleSupportRequestSubmit}
              style={{ display: "flex", flexDirection: "column", gap: "12px" }}
            >
              <div>
                <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                  {t("form_category", "Assistance Category *")}
                </label>
                <select
                  value={requestCategory}
                  onChange={(e) => setRequestCategory(e.target.value)}
                  required
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    borderRadius: "10px",
                    border: "1px solid rgba(230, 18, 126, 0.2)",
                    fontSize: "13px",
                    outline: "none",
                    backgroundColor: "#ffffff"
                  }}
                >
                  {liveCategories && liveCategories.length > 0 ? (
                    liveCategories.map((c: any) => (
                      <option key={c.id || c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))
                  ) : (
                    <option value="" disabled>
                      Loading dynamic categories from database...
                    </option>
                  )}
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                  {t("form_urgency", "Urgency Level")}
                </label>
                <select
                  value={requestUrgency}
                  onChange={(e) => setRequestUrgency(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    borderRadius: "10px",
                    border: "1px solid rgba(230, 18, 126, 0.2)",
                    fontSize: "13px",
                    outline: "none",
                    backgroundColor: "#ffffff"
                  }}
                >
                  <option value="HIGH">{t("urgency_high", "High Priority (Urgent Needs within 24-48 hrs)")}</option>
                  <option value="CRITICAL">{t("urgency_critical", "Critical Emergency (Immediate Crisis)")}</option>
                  <option value="MEDIUM">{t("urgency_medium", "Standard Support (Next 3-5 Working Days)")}</option>
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                  {t("form_notes", "Describe your current situation *")}
                </label>
                <textarea
                  rows={3}
                  value={requestNotes}
                  onChange={(e) => setRequestNotes(e.target.value)}
                  placeholder={t("form_notes_placeholder", "Provide brief details about what you urgently need...")}
                  required
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    borderRadius: "10px",
                    border: "1px solid rgba(230, 18, 126, 0.2)",
                    fontSize: "13px",
                    outline: "none",
                    resize: "vertical"
                  }}
                />
              </div>

              {/* Supporting Documents (N number of documents) */}
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
                  <label style={{ fontSize: "11px", fontWeight: 700, color: "#475569" }}>
                    {t("lbl_supporting_docs", "Supporting Documents")} ({requestDocuments.length})
                  </label>
                  <span style={{ fontSize: "10px", color: "#8E7287" }}>
                    {t("lbl_attach_docs_hint", "Attach bills, letters, notices, IDs")}
                  </span>
                </div>

                <input
                  type="file"
                  ref={requestFileInputRef}
                  onChange={handleRequestFileSelect}
                  multiple
                  accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx,.txt"
                  style={{ display: "none" }}
                />

                <button
                  type="button"
                  onClick={() => requestFileInputRef.current?.click()}
                  disabled={isUploadingDoc}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: "10px",
                    border: "1.5px dashed rgba(230, 18, 126, 0.3)",
                    backgroundColor: "#FFF5F9",
                    color: "#E6127E",
                    fontSize: "12px",
                    fontWeight: 700,
                    cursor: isUploadingDoc ? "wait" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    transition: "all 0.2s ease"
                  }}
                >
                  <Paperclip size={14} />
                  <span>{isUploadingDoc ? "Processing Files..." : t("btn_add_supporting_docs", "+ Add Supporting Documents (Multiple Allowed)")}</span>
                </button>

                {/* Uploaded Documents List */}
                {requestDocuments.length > 0 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "8px", maxHeight: "140px", overflowY: "auto", paddingRight: "2px" }}>
                    {requestDocuments.map((doc) => (
                      <div
                        key={doc.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "6px 10px",
                          borderRadius: "8px",
                          backgroundColor: "#F8FAFC",
                          border: "1px solid #E2E8F0",
                          fontSize: "11.5px"
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", overflow: "hidden" }}>
                          <FileText size={14} style={{ color: "#E6127E", flexShrink: 0 }} />
                          <span style={{ fontWeight: 700, color: "#1E293B", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "230px" }} title={doc.name}>
                            {doc.name}
                          </span>
                          <span style={{ fontSize: "10px", color: "#64748B", flexShrink: 0 }}>
                            ({doc.size})
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveRequestDocument(doc.id)}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#EF4444",
                            cursor: "pointer",
                            padding: "2px 4px",
                            display: "flex",
                            alignItems: "center"
                          }}
                          title="Remove document"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
                <button
                  type="button"
                  onClick={() => { setShowRequestModal(false); setRequestDocuments([]); }}
                  disabled={isSubmittingRequest}
                  style={{
                    flex: 1,
                    padding: "8px",
                    borderRadius: "10px",
                    border: "1px solid #E2E8F0",
                    backgroundColor: "#ffffff",
                    fontSize: "12px",
                    fontWeight: 700,
                    color: "#64748B",
                    cursor: "pointer"
                  }}
                >
                  {t("btn_cancel", "Cancel")}
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingRequest}
                  className="btn-gradient-magenta"
                  style={{ flex: 1, padding: "8px", fontSize: "12px", opacity: isSubmittingRequest ? 0.7 : 1 }}
                >
                  {isSubmittingRequest ? t("submitting", "Submitting...") : t("btn_submit_request", "Submit Request")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default BeneficiaryDashboardPage;