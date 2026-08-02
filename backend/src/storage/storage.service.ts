import {
  BadRequestException,
  Injectable,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const KITCHEN_ASSETS_BUCKET = 'kitchen_assets';

@Injectable()
export class StorageService implements OnModuleInit {
  private readonly logger = new Logger(StorageService.name);
  private supabase: SupabaseClient | null = null;

  onModuleInit() {
    const url = process.env.SUPABASE_URL?.trim();
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

    if (!url || !serviceRoleKey) {
      this.logger.warn(
        'SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not set — file uploads will fail until configured',
      );
      return;
    }

    this.supabase = createClient(url, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  /**
   * Upload a Multer file buffer to the `kitchen_assets` bucket and return its public URL.
   */
  async uploadFile(file: Express.Multer.File, path: string): Promise<string> {
    if (!this.supabase) {
      throw new BadRequestException(
        'File storage is not configured (missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)',
      );
    }

    if (!file?.buffer?.length) {
      throw new BadRequestException('Uploaded file is empty');
    }

    const objectPath = path.replace(/^\/+/, '');

    const { error } = await this.supabase.storage
      .from(KITCHEN_ASSETS_BUCKET)
      .upload(objectPath, file.buffer, {
        contentType: file.mimetype || 'application/octet-stream',
        upsert: false,
      });

    if (error) {
      this.logger.error(`Supabase upload failed: ${error.message}`);
      throw new BadRequestException(`Failed to upload file: ${error.message}`);
    }

    const { data } = this.supabase.storage
      .from(KITCHEN_ASSETS_BUCKET)
      .getPublicUrl(objectPath);

    if (!data?.publicUrl) {
      throw new BadRequestException('Failed to resolve public URL for uploaded file');
    }

    return data.publicUrl;
  }
}
