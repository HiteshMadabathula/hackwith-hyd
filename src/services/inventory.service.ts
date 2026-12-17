import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  avatarUrl?: string;
  settings: {
    autoRestockAlerts: boolean;
    emailNotifications: boolean;
    language?: string;
  };
}

class InventoryService {
  public async getProfile(): Promise<UserProfile> {
    let dbProfile = await prisma.userProfile.findUnique({
      where: { id: 'primary' },
    });

    if (!dbProfile) {
      dbProfile = await prisma.userProfile.create({
        data: {
          id: 'primary',
          name: 'Hitesh Ram',
          email: 'hitesh.ram@vendorlens.ai',
          role: 'Procurement Director',
          avatarUrl: '',
          autoRestockAlerts: true,
          emailNotifications: true,
          language: 'en',
        },
      });
    }

    return {
      name: dbProfile.name,
      email: dbProfile.email,
      role: dbProfile.role,
      avatarUrl: dbProfile.avatarUrl || '',
      settings: {
        autoRestockAlerts: dbProfile.autoRestockAlerts,
        emailNotifications: dbProfile.emailNotifications,
        language: dbProfile.language,
      },
    };
  }

  public async updateProfile(updates: Partial<UserProfile>): Promise<UserProfile> {
    const data: any = {};
    if (updates.name !== undefined) data.name = updates.name;
    if (updates.email !== undefined) data.email = updates.email;
    if (updates.role !== undefined) data.role = updates.role;
    if (updates.avatarUrl !== undefined) data.avatarUrl = updates.avatarUrl;
    if (updates.settings) {
      if (updates.settings.autoRestockAlerts !== undefined) data.autoRestockAlerts = updates.settings.autoRestockAlerts;
      if (updates.settings.emailNotifications !== undefined) data.emailNotifications = updates.settings.emailNotifications;
      if (updates.settings.language !== undefined) data.language = updates.settings.language;
    }

    const updated = await prisma.userProfile.upsert({
      where: { id: 'primary' },
      update: data,
      create: {
        id: 'primary',
        name: updates.name || 'Hitesh Ram',
        email: updates.email || 'hitesh.ram@vendorlens.ai',
        role: updates.role || 'Procurement Director',
        avatarUrl: updates.avatarUrl || '',
        autoRestockAlerts: updates.settings?.autoRestockAlerts ?? true,
        emailNotifications: updates.settings?.emailNotifications ?? true,
        language: updates.settings?.language || 'en',
      },
    });

    return {
      name: updated.name,
      email: updated.email,
      role: updated.role,
      avatarUrl: updated.avatarUrl || '',
      settings: {
        autoRestockAlerts: updated.autoRestockAlerts,
        emailNotifications: updated.emailNotifications,
        language: updated.language,
      },
    };
  }
}

export const inventoryService = new InventoryService();
