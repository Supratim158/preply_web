import { useEffect, useState } from 'react';
import {
  User,
  Mail,
  Briefcase,
  GraduationCap,
  Save,
  Plus,
  Trash2,
  LogOut,
  Loader2,
  ShieldCheck,
  Pencil,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import GlassCard from '../components/common/GlassCard';
import { useAuth } from '../context/AuthContext';
import { profileService } from '../services/profileService';
import { atsService } from '../services/atsService';
import { interviewService } from '../services/interviewService';
import { extractErrorMessage } from '../services/api';

export default function ProfilePage() {
  const { user, refreshProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [skills, setSkills] = useState(user?.skills || '');
  const [education, setEducation] = useState(user?.education || []);
  const [experience, setExperience] = useState(user?.experience || []);
  const [saving, setSaving] = useState(false);

  const [stats, setStats] = useState({ atsCount: 0, interviewCount: 0 });

  const syncFromUser = () => {
    if (!user) return;
    setName(user.name || '');
    setEmail(user.email || '');
    setSkills(user.skills || '');
    setEducation(user.education || []);
    setExperience(user.experience || []);
  };

  useEffect(() => {
    syncFromUser();
  }, [user]);

  useEffect(() => {
    const loadStats = async () => {
      const [atsRes, intRes] = await Promise.allSettled([
        atsService.getHistory(),
        interviewService.getHistory(),
      ]);
      setStats({
        atsCount: atsRes.status === 'fulfilled' ? (atsRes.value?.count ?? 0) : 0,
        interviewCount: intRes.status === 'fulfilled' ? (intRes.value?.count ?? 0) : 0,
      });
    };
    loadStats();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await profileService.updateProfile({
        name: name.trim(),
        email: email.trim(),
        skills: skills.trim(),
        education,
        experience,
      });
      await refreshProfile();
      toast.success('Profile updated successfully!');
      setIsEditing(false);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update profile'));
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    syncFromUser();
    setIsEditing(false);
  };

  const addEducation = () => {
    setEducation((prev) => [
      ...prev,
      { degree: '', institution: '', fieldOfStudy: '', startYear: 2020, endYear: 2024 },
    ]);
  };

  const addExperience = () => {
    setExperience((prev) => [
      ...prev,
      { company: '', role: '', startDate: 2022, endDate: 2024, description: '' },
    ]);
  };

  const skillTags = (skills || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F5F5F5]">
            My Profile
          </h1>
          <p className="mt-1 text-sm text-[#999999]">
            View and manage your career details, skills, education, and experience.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-medium text-red-300 hover:bg-red-500/20"
        >
          <LogOut className="h-3.5 w-3.5" />
          Logout
        </button>
      </div>

      {/* Top Account Summary */}
      <GlassCard glow className="p-6">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <img
              src={
                user?.profile ||
                'https://res.cloudinary.com/dwv7t8jvx/image/upload/v1771443605/profilepic_hh9twv.jpg'
              }
              alt={user?.name}
              className="h-16 w-16 rounded-2xl border border-white/15 object-cover"
            />
            <div>
              <h2 className="text-lg font-bold text-[#F5F5F5]">{user?.name}</h2>
              <p className="text-sm text-[#999999]">{user?.email}</p>
              <div className="mt-1.5 flex items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full border border-[#E7B66B]/30 bg-[#E7B66B]/10 px-2.5 py-0.5 text-[#E7B66B]">
                  <ShieldCheck className="h-3 w-3" />
                  {user?.authProvider === 'google' ? 'Google Account' : 'Email Account'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="rounded-xl border border-white/[0.08] bg-[#101010] px-4 py-2.5 text-center">
              <p className="text-lg font-bold text-[#F5F5F5]">{stats.atsCount}</p>
              <p className="text-[11px] text-[#999999]">ATS Scans</p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#101010] px-4 py-2.5 text-center">
              <p className="text-lg font-bold text-[#E7B66B]">{stats.interviewCount}</p>
              <p className="text-[11px] text-[#999999]">Interviews</p>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* VIEW MODE */}
      {!isEditing ? (
        <div className="space-y-6">
          <GlassCard className="p-6 space-y-5">
            <h3 className="text-base font-semibold text-[#F5F5F5]">
              Personal & Career Details
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-white/[0.08] bg-[#101010] p-4">
                <p className="text-xs text-[#999999]">Full Name</p>
                <p className="mt-1 text-sm font-medium text-[#F5F5F5]">
                  {user?.name || '—'}
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#101010] p-4">
                <p className="text-xs text-[#999999]">Email Address</p>
                <p className="mt-1 text-sm font-medium text-[#F5F5F5]">
                  {user?.email || '—'}
                </p>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs text-[#999999]">Skills</p>
              {skillTags.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {skillTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg border border-[#D97736]/30 bg-[#D97736]/10 px-3 py-1 text-xs font-medium text-[#E7B66B]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#999999]">No skills added yet.</p>
              )}
            </div>
          </GlassCard>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <GlassCard className="p-6">
              <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#F5F5F5]">
                <GraduationCap className="h-4 w-4 text-[#E7B66B]" />
                Education
              </h3>
              {education.length > 0 ? (
                <div className="space-y-3">
                  {education.map((edu, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-white/[0.08] bg-[#101010] p-4"
                    >
                      <p className="text-sm font-semibold text-[#F5F5F5]">
                        {edu.degree || 'Degree'} {edu.fieldOfStudy ? `in ${edu.fieldOfStudy}` : ''}
                      </p>
                      <p className="mt-0.5 text-xs text-[#999999]">
                        {edu.institution || 'Institution'} {edu.endYear ? `• ${edu.endYear}` : ''}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#999999]">No education entries added yet.</p>
              )}
            </GlassCard>

            <GlassCard className="p-6">
              <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#F5F5F5]">
                <Briefcase className="h-4 w-4 text-[#E7B66B]" />
                Work Experience
              </h3>
              {experience.length > 0 ? (
                <div className="space-y-3">
                  {experience.map((exp, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-white/[0.08] bg-[#101010] p-4"
                    >
                      <p className="text-sm font-semibold text-[#F5F5F5]">
                        {exp.role || 'Role'} {exp.company ? `at ${exp.company}` : ''}
                      </p>
                      {exp.startDate && (
                        <p className="mt-0.5 text-xs text-[#E7B66B]">
                          {exp.startDate} {exp.endDate ? `– ${exp.endDate}` : ''}
                        </p>
                      )}
                      {exp.description && (
                        <p className="mt-1.5 text-xs leading-relaxed text-[#999999]">
                          {exp.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#999999]">No experience entries added yet.</p>
              )}
            </GlassCard>
          </div>

          {/* Edit Profile Button Below Details */}
          <div>
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D97736] to-[#E7B66B] px-6 py-3 text-sm font-semibold text-[#080808] shadow-[0_0_24px_-4px_rgba(217,119,54,0.5)]"
            >
              <Pencil className="h-4 w-4" />
              Edit Profile
            </button>
          </div>
        </div>
      ) : (
        /* EDIT MODE */
        <form onSubmit={handleSaveProfile} className="space-y-6">
          <GlassCard className="p-6 space-y-5">
            <h3 className="text-base font-semibold text-[#F5F5F5]">
              Edit Personal & Career Details
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#999999]">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999999]" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#101010] py-2.5 pl-10 pr-4 text-sm text-[#F5F5F5] focus:border-[#D97736] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#999999]">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999999]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#101010] py-2.5 pl-10 pr-4 text-sm text-[#F5F5F5] focus:border-[#D97736] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#999999]">
                Skills (comma-separated)
              </label>
              <input
                type="text"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="React, Node.js, TypeScript, System Design..."
                className="w-full rounded-xl border border-white/[0.1] bg-[#101010] px-4 py-2.5 text-sm text-[#F5F5F5] focus:border-[#D97736] focus:outline-none"
              />
            </div>
          </GlassCard>

          {/* Education */}
          <GlassCard className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-base font-semibold text-[#F5F5F5]">
                <GraduationCap className="h-4 w-4 text-[#E7B66B]" />
                Education
              </h3>
              <button
                type="button"
                onClick={addEducation}
                className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-[#101010] px-3 py-1.5 text-xs text-[#E7B66B] hover:border-[#D97736]/50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>

            {education.map((edu, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-3 rounded-xl border border-white/[0.08] bg-[#101010] p-4 sm:grid-cols-4"
              >
                <input
                  placeholder="Degree"
                  value={edu.degree || ''}
                  onChange={(e) => {
                    const copy = [...education];
                    copy[idx] = { ...copy[idx], degree: e.target.value };
                    setEducation(copy);
                  }}
                  className="rounded-lg border border-white/[0.08] bg-[#151515] px-3 py-2 text-xs text-[#F5F5F5]"
                />
                <input
                  placeholder="Institution"
                  value={edu.institution || ''}
                  onChange={(e) => {
                    const copy = [...education];
                    copy[idx] = { ...copy[idx], institution: e.target.value };
                    setEducation(copy);
                  }}
                  className="rounded-lg border border-white/[0.08] bg-[#151515] px-3 py-2 text-xs text-[#F5F5F5]"
                />
                <input
                  placeholder="Field of Study"
                  value={edu.fieldOfStudy || ''}
                  onChange={(e) => {
                    const copy = [...education];
                    copy[idx] = { ...copy[idx], fieldOfStudy: e.target.value };
                    setEducation(copy);
                  }}
                  className="rounded-lg border border-white/[0.08] bg-[#151515] px-3 py-2 text-xs text-[#F5F5F5]"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="End Year"
                    value={edu.endYear || ''}
                    onChange={(e) => {
                      const copy = [...education];
                      copy[idx] = { ...copy[idx], endYear: Number(e.target.value) };
                      setEducation(copy);
                    }}
                    className="w-full rounded-lg border border-white/[0.08] bg-[#151515] px-3 py-2 text-xs text-[#F5F5F5]"
                  />
                  <button
                    type="button"
                    onClick={() => setEducation(education.filter((_, i) => i !== idx))}
                    className="rounded-lg p-2 text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </GlassCard>

          {/* Experience */}
          <GlassCard className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-base font-semibold text-[#F5F5F5]">
                <Briefcase className="h-4 w-4 text-[#E7B66B]" />
                Work Experience
              </h3>
              <button
                type="button"
                onClick={addExperience}
                className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-[#101010] px-3 py-1.5 text-xs text-[#E7B66B] hover:border-[#D97736]/50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>

            {experience.map((exp, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded-xl border border-white/[0.08] bg-[#101010] p-4"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    placeholder="Company"
                    value={exp.company || ''}
                    onChange={(e) => {
                      const copy = [...experience];
                      copy[idx] = { ...copy[idx], company: e.target.value };
                      setExperience(copy);
                    }}
                    className="rounded-lg border border-white/[0.08] bg-[#151515] px-3 py-2 text-xs text-[#F5F5F5]"
                  />
                  <input
                    placeholder="Role"
                    value={exp.role || ''}
                    onChange={(e) => {
                      const copy = [...experience];
                      copy[idx] = { ...copy[idx], role: e.target.value };
                      setExperience(copy);
                    }}
                    className="rounded-lg border border-white/[0.08] bg-[#151515] px-3 py-2 text-xs text-[#F5F5F5]"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      placeholder="Start Year"
                      value={exp.startDate || ''}
                      onChange={(e) => {
                        const copy = [...experience];
                        copy[idx] = { ...copy[idx], startDate: Number(e.target.value) };
                        setExperience(copy);
                      }}
                      className="w-full rounded-lg border border-white/[0.08] bg-[#151515] px-3 py-2 text-xs text-[#F5F5F5]"
                    />
                    <button
                      type="button"
                      onClick={() => setExperience(experience.filter((_, i) => i !== idx))}
                      className="rounded-lg p-2 text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <textarea
                  rows={2}
                  placeholder="Description & impact..."
                  value={exp.description || ''}
                  onChange={(e) => {
                    const copy = [...experience];
                    copy[idx] = { ...copy[idx], description: e.target.value };
                    setExperience(copy);
                  }}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#151515] px-3 py-2 text-xs text-[#F5F5F5]"
                />
              </div>
            ))}
          </GlassCard>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D97736] to-[#E7B66B] px-6 py-3 text-sm font-semibold text-[#080808] disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Changes
            </button>
            <button
              type="button"
              onClick={handleCancelEdit}
              className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-[#151515] px-5 py-3 text-sm font-medium text-[#F5F5F5]"
            >
              <X className="h-4 w-4" />
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
