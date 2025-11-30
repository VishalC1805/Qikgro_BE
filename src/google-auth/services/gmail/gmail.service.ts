import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailerService } from '@nestjs-modules/mailer';
import { google } from 'googleapis';
import { Options } from 'nodemailer/lib/smtp-transport';
@Injectable()
export class GmailService {
  constructor(
    private readonly configService: ConfigService,
    private readonly mailerService: MailerService,
  ) {}
  async sendMail(code: string, FullName: string) {
    const OAuth2 = google.auth.OAuth2;
    const oauth2Client = new OAuth2(
      process.env.GMAIL_CLIENT_ID,
      process.env.GMAIL_CLIENT_SECRET,
      'https://developers.google.com/oauthplayground',
    );
    oauth2Client.setCredentials({
      refresh_token: process.env.GMAIL_REFRESH_TOKEN,
    });
    const accessToken: string = await new Promise((resolve, reject) => {
      oauth2Client.getAccessToken((err, token) => {
        if (err) {
          reject('Failed to create access token');
        }
        resolve(token);
      });
    });

    const config: Options = {
      service: 'gmail',
      auth: {
        type: 'OAuth2',
        user: this.configService.get('GMAIL_EMAIL'),
        clientId: this.configService.get('GMAIL_CLIENT_ID'),
        clientSecret: this.configService.get('GMAIL_CLIENT_SECRET'),
        accessToken,
      },
    };
    // const transportConfig =
    this.mailerService.addTransporter('gmail', config);

    try {
      await this.mailerService.sendMail({
        transporterName: 'gmail',
        to: 'dheerajsbhojak777@gmail.com',
        from: 'noreply@qikgro.com',
        subject: 'Verification Code',
        template: 'index',
        context: {
          code: code,
          username: FullName,
        },
      });
      return true;
    } catch (err) {
      console.log('Error sending mail:', err);
    }
  }

  async sendMailOtp(sendOtpDetails: {
    otp: string;
    fullName: string;
    email: string;
  }) {
    const OAuth2 = google.auth.OAuth2;
    const oauth2Client = new OAuth2(
      process.env.GMAIL_CLIENT_ID,
      process.env.GMAIL_CLIENT_SECRET,
      'https://developers.google.com/oauthplayground',
    );
    oauth2Client.setCredentials({
      refresh_token: process.env.GMAIL_REFRESH_TOKEN,
    });
    const accessToken: string = await new Promise((resolve, reject) => {
      oauth2Client.getAccessToken((err, token) => {
        if (err) {
          reject('Failed to create access token');
        }
        resolve(token);
      });
    });

    const config: Options = {
      service: 'gmail',
      auth: {
        type: 'OAuth2',
        user: this.configService.get('GMAIL_EMAIL'),
        clientId: this.configService.get('GMAIL_CLIENT_ID'),
        clientSecret: this.configService.get('GMAIL_CLIENT_SECRET'),
        accessToken,
      },
    };
    this.mailerService.addTransporter('gmail', config);

    try {
      await this.mailerService.sendMail({
        transporterName: 'gmail',
        to: sendOtpDetails.email,
        from: 'noreply@qikgro.com',
        subject: 'Verification Code',
        template: 'index',
        context: {
          code: sendOtpDetails.otp,
          username: sendOtpDetails.fullName,
        },
      });
      return true;
    } catch (err) {
      console.log('Error sending mail:', err);
    }
  }
}
