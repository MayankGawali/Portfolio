'use client';

import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import {
  ConfirmDialog,
  inputCls,
  labelCls,
  type AdminToast,
} from "@/components/admin/AdminShared";

type SkillCategoryRecord = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
  isPublished: boolean;
  skills: Array<{
    id: string;
    categoryId: string;
    name: string;
    iconKey: string;
    summary: string | null;
    proficiency: number | null;
    sortOrder: number;
    isPublished: boolean;
  }>;
};

type ExperienceRecord = {
  id: string;
  kind: "EXPERIENCE" | "INTERNSHIP" | "ACHIEVEMENT";
  roleTitle: string;
  organization: string;
  location: string | null;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  summary: string;
  highlights: string[];
  techUsed: string[];
  url: string | null;
  sortOrder: number;
  isPublished: boolean;
};

type EducationRecord = {
  id: string;
  degree: string;
  fieldOfStudy: string | null;
  institution: string;
  location: string | null;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  summary: string | null;
  highlights: string[];
  sortOrder: number;
  isPublished: boolean;
};

type CertificationRecord = {
  id: string;
  title: string;
  issuer: string;
  credentialId: string | null;
  credentialUrl: string | null;
  issuedAt: string | null;
  summary: string | null;
  sortOrder: number;
  isPublished: boolean;
};

type SocialRecord = {
  id: string;
  platform: string;
  label: string;
  url: string;
  iconKey: string;
  sortOrder: number;
  isPublished: boolean;
  showInHero: boolean;
  showInFooter: boolean;
};

export function AdminSkillsPanel({
  onNotify,
  onMutated,
}: {
  onNotify: (toast: AdminToast) => void;
  onMutated: () => void;
}) {
  const [categories, setCategories] = useState<SkillCategoryRecord[]>([]);
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [skillCategoryId, setSkillCategoryId] = useState("");
  const [skillName, setSkillName] = useState("");
  const [skillIcon, setSkillIcon] = useState("code2");
  const [skillSummary, setSkillSummary] = useState("");
  const [skillProf, setSkillProf] = useState("");
  const [deleteReq, setDeleteReq] = useState<{
    entity: "category" | "skill";
    id: string;
    label: string;
  } | null>(null);

  async function load() {
    const res = await fetch("/api/admin/skills");
    const json = (await res.json()) as {
      ok: boolean;
      data?: SkillCategoryRecord[];
    };
    if (json.ok && json.data) {
      setCategories(json.data);
      if (!skillCategoryId && json.data[0]) {
        setSkillCategoryId(json.data[0].id);
      }
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/skills")
      .then((r) => r.json())
      .then((json: { ok: boolean; data?: SkillCategoryRecord[] }) => {
        if (!active) return;
        if (json.ok && json.data) {
          setCategories(json.data);
          if (json.data[0]) {
            setSkillCategoryId((prev) => prev || json.data![0]!.id);
          }
        }
      });
    return () => {
      active = false;
    };
  }, []);

  async function addCategory(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/skills", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: "category",
        name: catName,
        description: catDesc || null,
        sortOrder: categories.length,
        isPublished: true,
      }),
    });
    const json = (await res.json()) as { ok: boolean; error?: string };
    if (!res.ok || !json.ok) {
      onNotify({ type: "error", message: json.error || "Failed to add category." });
      return;
    }
    setCatName("");
    setCatDesc("");
    onNotify({ type: "success", message: "Skill category added." });
    await load();
    onMutated();
  }

  async function addSkill(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/skills", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: "skill",
        categoryId: skillCategoryId,
        name: skillName,
        iconKey: skillIcon || "code",
        summary: skillSummary || null,
        proficiency: skillProf ? Number(skillProf) : null,
        isPublished: true,
      }),
    });
    const json = (await res.json()) as { ok: boolean; error?: string };
    if (!res.ok || !json.ok) {
      onNotify({ type: "error", message: json.error || "Failed to add skill." });
      return;
    }
    setSkillName("");
    setSkillSummary("");
    setSkillProf("");
    onNotify({ type: "success", message: "Skill added." });
    await load();
    onMutated();
  }

  async function togglePublish(
    entity: "category" | "skill",
    id: string,
    isPublished: boolean
  ) {
    await fetch("/api/admin/skills", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity, id, isPublished }),
    });
    await load();
    onMutated();
  }

  async function confirmDelete() {
    if (!deleteReq) return;
    await fetch(
      `/api/admin/skills?entity=${deleteReq.entity}&id=${encodeURIComponent(
        deleteReq.id
      )}`,
      { method: "DELETE" }
    );
    setDeleteReq(null);
    onNotify({ type: "success", message: "Removed successfully." });
    await load();
    onMutated();
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-ink">
          Technical Skills &amp; Domains
        </h2>
        <p className="text-xs text-muted">
          Organize skills across engineering categories. Proficiency percentages
          stay hidden unless configured and enabled in Settings.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form
          onSubmit={addCategory}
          className="rounded-2xl border border-ink/12 bg-surface p-5 space-y-4"
        >
          <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-accent">
            Add Skill Domain
          </h3>
          <div>
            <label className={labelCls}>Category Name *</label>
            <input
              required
              className={inputCls}
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="e.g. Distributed Systems"
            />
          </div>
          <div>
            <label className={labelCls}>Description</label>
            <input
              className={inputCls}
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 font-mono text-xs font-semibold text-canvas"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Domain
          </button>
        </form>

        <form
          onSubmit={addSkill}
          className="rounded-2xl border border-ink/12 bg-surface p-5 space-y-4"
        >
          <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-accent">
            Add Skill Item
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Domain *</label>
              <select
                required
                className={inputCls}
                value={skillCategoryId}
                onChange={(e) => setSkillCategoryId(e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Skill Name *</label>
              <input
                required
                className={inputCls}
                value={skillName}
                onChange={(e) => setSkillName(e.target.value)}
                placeholder="e.g. GraphQL"
              />
            </div>
            <div>
              <label className={labelCls}>Icon Key</label>
              <select
                className={inputCls}
                value={skillIcon}
                onChange={(e) => setSkillIcon(e.target.value)}
              >
                <option value="code2">code2</option>
                <option value="atom">atom (React)</option>
                <option value="layers">layers (Next.js)</option>
                <option value="server">server</option>
                <option value="database">database</option>
                <option value="cloud">cloud</option>
                <option value="shield">shield</option>
                <option value="sparkles">sparkles</option>
                <option value="cpu">cpu (AI)</option>
                <option value="terminal">terminal</option>
                <option value="gitbranch">gitbranch</option>
                <option value="box">box (3D)</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Proficiency (Optional 1-100)</label>
              <input
                type="number"
                min={1}
                max={100}
                className={inputCls}
                value={skillProf}
                onChange={(e) => setSkillProf(e.target.value)}
                placeholder="Leave blank to omit"
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>Short Technical Note</label>
            <input
              className={inputCls}
              value={skillSummary}
              onChange={(e) => setSkillSummary(e.target.value)}
              placeholder="e.g. Schema-first API design"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 font-mono text-xs font-semibold text-canvas"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Skill
          </button>
        </form>
      </div>

      <div className="space-y-4">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="rounded-2xl border border-ink/12 bg-surface p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 pb-3">
              <div>
                <h4 className="font-display text-lg font-bold text-ink">
                  {cat.name}
                </h4>
                {cat.description && (
                  <p className="text-xs text-muted">{cat.description}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    void togglePublish("category", cat.id, !cat.isPublished)
                  }
                  className="rounded-lg border border-ink/12 p-2 text-xs text-muted hover:text-ink"
                  title={cat.isPublished ? "Unpublish" : "Publish"}
                >
                  {cat.isPublished ? (
                    <Eye className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteReq({
                      entity: "category",
                      id: cat.id,
                      label: cat.name,
                    })
                  }
                  className="rounded-lg border border-danger/30 p-2 text-danger"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {cat.skills.map((skill) => (
                <div
                  key={skill.id}
                  className="inline-flex items-center gap-2 rounded-lg border border-ink/12 bg-canvas px-3 py-1.5 text-xs"
                >
                  <span className={skill.isPublished ? "text-ink" : "text-subtle line-through"}>
                    {skill.name}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      void togglePublish("skill", skill.id, !skill.isPublished)
                    }
                    className="text-muted hover:text-accent"
                    aria-label="Toggle skill visibility"
                  >
                    {skill.isPublished ? "●" : "○"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteReq({
                        entity: "skill",
                        id: skill.id,
                        label: skill.name,
                      })
                    }
                    className="text-danger hover:opacity-80"
                    aria-label={`Delete ${skill.name}`}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteReq)}
        title="Confirm Removal"
        description={`Delete "${deleteReq?.label}"? This action cannot be undone.`}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteReq(null)}
      />
    </div>
  );
}

export function AdminCredentialsPanel({
  onNotify,
  onMutated,
}: {
  onNotify: (toast: AdminToast) => void;
  onMutated: () => void;
}) {
  const [experiences, setExperiences] = useState<ExperienceRecord[]>([]);
  const [education, setEducation] = useState<EducationRecord[]>([]);
  const [certs, setCerts] = useState<CertificationRecord[]>([]);
  const [socials, setSocials] = useState<SocialRecord[]>([]);

  // Experience form
  const [expKind, setExpKind] =
    useState<ExperienceRecord["kind"]>("EXPERIENCE");
  const [expRole, setExpRole] = useState("");
  const [expOrg, setExpOrg] = useState("");
  const [expStart, setExpStart] = useState("2024-01-01");
  const [expEnd, setExpEnd] = useState("");
  const [expCurrent, setExpCurrent] = useState(false);
  const [expSummary, setExpSummary] = useState("");
  const [expPub, setExpPub] = useState(true);

  // Education form
  const [eduDegree, setEduDegree] = useState("");
  const [eduField, setEduField] = useState("");
  const [eduInst, setEduInst] = useState("");
  const [eduStart, setEduStart] = useState("2020-09-01");
  const [eduEnd, setEduEnd] = useState("");
  const [eduPub, setEduPub] = useState(true);

  // Cert form
  const [certTitle, setCertTitle] = useState("");
  const [certIssuer, setCertIssuer] = useState("");
  const [certUrl, setCertUrl] = useState("");
  const [certPub, setCertPub] = useState(true);

  // Social form
  const [socPlatform, setSocPlatform] = useState("");
  const [socLabel, setSocLabel] = useState("");
  const [socUrl, setSocUrl] = useState("");
  const [socIcon, setSocIcon] = useState("globe");

  async function loadAll() {
    const [eRes, edRes, cRes, sRes] = await Promise.all([
      fetch("/api/admin/experience").then((r) => r.json()),
      fetch("/api/admin/education").then((r) => r.json()),
      fetch("/api/admin/certifications").then((r) => r.json()),
      fetch("/api/admin/social").then((r) => r.json()),
    ]);
    if (eRes.ok) setExperiences(eRes.data);
    if (edRes.ok) setEducation(edRes.data);
    if (cRes.ok) setCerts(cRes.data);
    if (sRes.ok) setSocials(sRes.data);
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/experience").then((r) => r.json()),
      fetch("/api/admin/education").then((r) => r.json()),
      fetch("/api/admin/certifications").then((r) => r.json()),
      fetch("/api/admin/social").then((r) => r.json()),
    ]).then(([eRes, edRes, cRes, sRes]) => {
      if (!active) return;
      if (eRes.ok) setExperiences(eRes.data);
      if (edRes.ok) setEducation(edRes.data);
      if (cRes.ok) setCerts(cRes.data);
      if (sRes.ok) setSocials(sRes.data);
    });
    return () => {
      active = false;
    };
  }, []);

  async function createExperience(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/experience", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: expKind,
        roleTitle: expRole,
        organization: expOrg,
        startDate: expStart,
        endDate: expCurrent ? null : expEnd || null,
        isCurrent: expCurrent,
        summary: expSummary,
        isPublished: expPub,
      }),
    });
    const json = (await res.json()) as { ok: boolean; error?: string };
    if (!res.ok || !json.ok) {
      onNotify({ type: "error", message: json.error || "Failed to create entry." });
      return;
    }
    setExpRole("");
    setExpOrg("");
    setExpSummary("");
    onNotify({ type: "success", message: "Experience/Achievement saved." });
    await loadAll();
    onMutated();
  }

  async function createEducation(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/education", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        degree: eduDegree,
        fieldOfStudy: eduField || null,
        institution: eduInst,
        startDate: eduStart,
        endDate: eduEnd || null,
        isCurrent: !eduEnd,
        isPublished: eduPub,
      }),
    });
    const json = (await res.json()) as { ok: boolean; error?: string };
    if (!res.ok || !json.ok) {
      onNotify({ type: "error", message: json.error || "Failed to add education." });
      return;
    }
    setEduDegree("");
    setEduField("");
    setEduInst("");
    onNotify({ type: "success", message: "Education entry saved." });
    await loadAll();
    onMutated();
  }

  async function createCert(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/certifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: certTitle,
        issuer: certIssuer,
        credentialUrl: certUrl || null,
        isPublished: certPub,
      }),
    });
    const json = (await res.json()) as { ok: boolean; error?: string };
    if (!res.ok || !json.ok) {
      onNotify({ type: "error", message: json.error || "Failed to add certification." });
      return;
    }
    setCertTitle("");
    setCertIssuer("");
    setCertUrl("");
    onNotify({ type: "success", message: "Certification saved." });
    await loadAll();
    onMutated();
  }

  async function createSocial(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/social", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        platform: socPlatform,
        label: socLabel || socPlatform,
        url: socUrl,
        iconKey: socIcon,
        isPublished: true,
        showInHero: true,
        showInFooter: true,
      }),
    });
    const json = (await res.json()) as { ok: boolean; error?: string };
    if (!res.ok || !json.ok) {
      onNotify({ type: "error", message: json.error || "Failed to save social link." });
      return;
    }
    setSocPlatform("");
    setSocLabel("");
    setSocUrl("");
    onNotify({ type: "success", message: "Social link added." });
    await loadAll();
    onMutated();
  }

  async function removeItem(endpoint: string, id: string) {
    await fetch(`${endpoint}?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    onNotify({ type: "success", message: "Deleted entry." });
    await loadAll();
    onMutated();
  }

  async function togglePublishItem(
    endpoint: string,
    id: string,
    isPublished: boolean
  ) {
    await fetch(endpoint, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isPublished }),
    });
    await loadAll();
    onMutated();
  }

  return (
    <div className="space-y-10">
      {/* Experience & Achievements */}
      <section className="rounded-2xl border border-ink/12 bg-surface p-6 space-y-5">
        <h2 className="font-display text-xl font-bold text-ink">
          Experience, Internships &amp; Achievements
        </h2>
        <form onSubmit={createExperience} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Kind</label>
            <select
              className={inputCls}
              value={expKind}
              onChange={(e) =>
                setExpKind(e.target.value as ExperienceRecord["kind"])
              }
            >
              <option value="EXPERIENCE">Professional Experience</option>
              <option value="INTERNSHIP">Internship</option>
              <option value="ACHIEVEMENT">Achievement</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Role / Title *</label>
            <input
              required
              className={inputCls}
              value={expRole}
              onChange={(e) => setExpRole(e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls}>Organization *</label>
            <input
              required
              className={inputCls}
              value={expOrg}
              onChange={(e) => setExpOrg(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={labelCls}>Start Date *</label>
              <input
                type="date"
                required
                className={inputCls}
                value={expStart}
                onChange={(e) => setExpStart(e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>End Date</label>
              <input
                type="date"
                disabled={expCurrent}
                className={inputCls}
                value={expEnd}
                onChange={(e) => setExpEnd(e.target.value)}
              />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Summary *</label>
            <textarea
              required
              rows={2}
              className={inputCls}
              value={expSummary}
              onChange={(e) => setExpSummary(e.target.value)}
            />
          </div>
          <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-5 text-xs text-ink">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={expCurrent}
                  onChange={(e) => setExpCurrent(e.target.checked)}
                />
                Current Role
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={expPub}
                  onChange={(e) => setExpPub(e.target.checked)}
                />
                Publish Publicly
              </label>
            </div>
            <button
              type="submit"
              className="rounded-lg bg-accent px-4 py-2 font-mono text-xs font-semibold text-canvas"
            >
              Add Entry
            </button>
          </div>
        </form>

        <div className="space-y-2 pt-2">
          {experiences.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-ink/10 bg-canvas px-4 py-3 text-xs"
            >
              <div>
                <span className="font-mono text-[10px] text-accent mr-2">
                  {item.kind}
                </span>
                <span className="font-semibold text-ink">{item.roleTitle}</span>{" "}
                <span className="text-muted">@ {item.organization}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    void togglePublishItem(
                      "/api/admin/experience",
                      item.id,
                      !item.isPublished
                    )
                  }
                  className="rounded border border-ink/15 px-2.5 py-1 font-mono"
                >
                  {item.isPublished ? "Published" : "Draft"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void removeItem("/api/admin/experience", item.id)
                  }
                  className="text-danger p-1"
                  aria-label="Delete experience"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Education & Certifications */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-ink/12 bg-surface p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-ink">Education</h2>
          <form onSubmit={createEducation} className="space-y-3">
            <input
              required
              className={inputCls}
              placeholder="Degree (e.g. B.S. Computer Science)"
              value={eduDegree}
              onChange={(e) => setEduDegree(e.target.value)}
            />
            <input
              className={inputCls}
              placeholder="Field of Study (optional)"
              value={eduField}
              onChange={(e) => setEduField(e.target.value)}
            />
            <input
              required
              className={inputCls}
              placeholder="Institution"
              value={eduInst}
              onChange={(e) => setEduInst(e.target.value)}
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                required
                className={inputCls}
                value={eduStart}
                onChange={(e) => setEduStart(e.target.value)}
              />
              <input
                type="date"
                className={inputCls}
                value={eduEnd}
                onChange={(e) => setEduEnd(e.target.value)}
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs text-ink">
                <input
                  type="checkbox"
                  checked={eduPub}
                  onChange={(e) => setEduPub(e.target.checked)}
                />
                Publish
              </label>
              <button
                type="submit"
                className="rounded-lg bg-accent px-4 py-2 font-mono text-xs font-semibold text-canvas"
              >
                Add Education
              </button>
            </div>
          </form>
          <div className="space-y-2">
            {education.map((ed) => (
              <div
                key={ed.id}
                className="flex items-center justify-between rounded-xl border border-ink/10 bg-canvas px-3.5 py-2.5 text-xs"
              >
                <span className="text-ink truncate">
                  {ed.degree} — {ed.institution}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void togglePublishItem(
                        "/api/admin/education",
                        ed.id,
                        !ed.isPublished
                      )
                    }
                    className="font-mono text-[10px] text-accent"
                  >
                    {ed.isPublished ? "Pub" : "Draft"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void removeItem("/api/admin/education", ed.id)
                    }
                    className="text-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-ink/12 bg-surface p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-ink">
            Certifications
          </h2>
          <form onSubmit={createCert} className="space-y-3">
            <input
              required
              className={inputCls}
              placeholder="Certification Title"
              value={certTitle}
              onChange={(e) => setCertTitle(e.target.value)}
            />
            <input
              required
              className={inputCls}
              placeholder="Issuer"
              value={certIssuer}
              onChange={(e) => setCertIssuer(e.target.value)}
            />
            <input
              className={inputCls}
              placeholder="Credential URL (https://...)"
              value={certUrl}
              onChange={(e) => setCertUrl(e.target.value)}
            />
            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs text-ink">
                <input
                  type="checkbox"
                  checked={certPub}
                  onChange={(e) => setCertPub(e.target.checked)}
                />
                Publish
              </label>
              <button
                type="submit"
                className="rounded-lg bg-accent px-4 py-2 font-mono text-xs font-semibold text-canvas"
              >
                Add Certification
              </button>
            </div>
          </form>
          <div className="space-y-2">
            {certs.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between rounded-xl border border-ink/10 bg-canvas px-3.5 py-2.5 text-xs"
              >
                <span className="text-ink truncate">
                  {c.title} ({c.issuer})
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void togglePublishItem(
                        "/api/admin/certifications",
                        c.id,
                        !c.isPublished
                      )
                    }
                    className="font-mono text-[10px] text-accent"
                  >
                    {c.isPublished ? "Pub" : "Draft"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void removeItem("/api/admin/certifications", c.id)
                    }
                    className="text-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Social Links */}
      <section className="rounded-2xl border border-ink/12 bg-surface p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-ink">
          Social &amp; Profile Links
        </h2>
        <form
          onSubmit={createSocial}
          className="grid grid-cols-1 gap-3 sm:grid-cols-4"
        >
          <input
            required
            className={inputCls}
            placeholder="Platform (GitHub, LinkedIn, X)"
            value={socPlatform}
            onChange={(e) => setSocPlatform(e.target.value)}
          />
          <input
            className={inputCls}
            placeholder="Accessible Label"
            value={socLabel}
            onChange={(e) => setSocLabel(e.target.value)}
          />
          <input
            required
            className={inputCls}
            placeholder="https://..."
            value={socUrl}
            onChange={(e) => setSocUrl(e.target.value)}
          />
          <div className="flex gap-2">
            <select
              className={inputCls}
              value={socIcon}
              onChange={(e) => setSocIcon(e.target.value)}
            >
              <option value="github">github</option>
              <option value="linkedin">linkedin</option>
              <option value="globe">globe</option>
              <option value="mail">mail</option>
              <option value="message">message</option>
            </select>
            <button
              type="submit"
              className="shrink-0 rounded-lg bg-accent px-4 py-2 font-mono text-xs font-semibold text-canvas"
            >
              Add
            </button>
          </div>
        </form>

        <div className="space-y-2">
          {socials.map((s) => (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ink/10 bg-canvas px-4 py-2.5 text-xs"
            >
              <div className="min-w-0">
                <span className="font-semibold text-ink mr-2">
                  {s.platform}
                </span>
                <span className="text-muted truncate">{s.url}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    void togglePublishItem(
                      "/api/admin/social",
                      s.id,
                      !s.isPublished
                    )
                  }
                  className="font-mono text-[10px] text-accent"
                >
                  {s.isPublished ? "Published" : "Hidden"}
                </button>
                <button
                  type="button"
                  onClick={() => void removeItem("/api/admin/social", s.id)}
                  className="text-danger"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
