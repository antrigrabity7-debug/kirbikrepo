import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import api from '../../lib/axios';
import { useAuthStore } from '../../stores/authStore';
import { UserPageHeader } from '../../components/layout/UserLayout';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { FileUpload } from '../../components/ui/FileUpload';
import pageTurnSoundWav from '../../assets/mixkit-page-turn-single-1104.wav';
import pageTurnSoundMp3 from '../../assets/freesounds123-book-opening-345808.mp3';


const profileSchema = z.object({
  name: z.string().min(2),
  phoneNumber: z.string().optional().nullable().or(z.literal('')),
});
const passwordSchema = z.object({
  currentPassword: z.string().min(6),
  newPassword: z.string().min(6),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [selectedSound, setSelectedSound] = useState(localStorage.getItem('bookPageSound') || 'mp3');

  const playPreview = (soundType: string) => {
    const audio = new Audio(soundType === 'wav' ? pageTurnSoundWav : pageTurnSoundMp3);
    audio.play().catch((err) => console.warn('Audio play error:', err));
  };

  const handleSoundChange = (soundType: string) => {
    localStorage.setItem('bookPageSound', soundType);
    setSelectedSound(soundType);
    playPreview(soundType);
    toast.success('Sound setting updated!');
  };


  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      phoneNumber: user?.phoneNumber || '',
    },
  });
  const passwordForm = useForm({ resolver: zodResolver(passwordSchema) });

  const onProfileSubmit = async (data: { name: string; phoneNumber?: string | null }) => {
    try {
      let avatar = user?.avatar;
      if (avatarFile) {
        avatar = URL.createObjectURL(avatarFile);
      }
      await api.put('/auth/profile', { name: data.name, avatar, phoneNumber: data.phoneNumber || null });
      updateUser({ name: data.name, avatar: avatar || null, phoneNumber: data.phoneNumber || null });
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    }
  };

  const onPasswordSubmit = async (data: { currentPassword: string; newPassword: string }) => {
    try {
      await api.put('/auth/change-password', data);
      toast.success('Password changed');
      passwordForm.reset();
    } catch {
      toast.error('Failed to change password');
    }
  };

  return (
    <div>
      <UserPageHeader title="Profile" description="Manage your account settings." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <h2 className="mb-4 text-lg font-semibold">Personal Information</h2>
          <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
            <FileUpload
              label="Upload avatar"
              file={avatarFile}
              preview={user?.avatar}
              onFileSelect={setAvatarFile}
            />
            <Input label="Name" error={profileForm.formState.errors.name?.message as string} {...profileForm.register('name')} />
            <Input label="Phone Number" error={profileForm.formState.errors.phoneNumber?.message as string} {...profileForm.register('phoneNumber')} />
            <Input label="Email" value={user?.email || ''} disabled />
            <Button type="submit">Save Changes</Button>
          </form>
        </Card>
        <Card>
          <h2 className="mb-4 text-lg font-semibold">Change Password</h2>
          <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
            <Input label="Current Password" type="password" {...passwordForm.register('currentPassword')} />
            <Input label="New Password" type="password" {...passwordForm.register('newPassword')} />
            <Input label="Confirm Password" type="password" error={passwordForm.formState.errors.confirmPassword?.message as string} {...passwordForm.register('confirmPassword')} />
            <Button type="submit">Change Password</Button>
          </form>
        </Card>
        <Card>
          <h2 className="mb-4 text-lg font-semibold">App Settings</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-350 block mb-2">
                Book Page Turn Sound
              </label>
              <div className="space-y-2">
                <label className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-750 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors">
                  <input
                    type="radio"
                    name="pageSound"
                    value="mp3"
                    checked={selectedSound === 'mp3'}
                    onChange={() => handleSoundChange('mp3')}
                    className="h-4 w-4 text-brand-650 focus:ring-brand-500"
                  />
                  <div>
                    <p className="text-sm font-medium text-slate-905 dark:text-slate-100">Book Opening & Turn</p>
                    <p className="text-xs text-slate-500">Premium MP3 effect</p>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-750 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors">
                  <input
                    type="radio"
                    name="pageSound"
                    value="wav"
                    checked={selectedSound === 'wav'}
                    onChange={() => handleSoundChange('wav')}
                    className="h-4 w-4 text-brand-650 focus:ring-brand-500"
                  />
                  <div>
                    <p className="text-sm font-medium text-slate-905 dark:text-slate-100">Classic Page Turn</p>
                    <p className="text-xs text-slate-500">Traditional WAV effect</p>
                  </div>
                </label>
              </div>
            </div>
            <div className="pt-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-center"
                onClick={() => playPreview(selectedSound)}
              >
                Play Sound Preview
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
