<?php

namespace App\Utils;

class EmailTemplates
{
    /**
     * Generate a prestigious faculty welcome email
     */
    public static function getFacultyWelcome($name, $email, $password)
    {
        return "
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: 'Playfair Display', serif; background-color: #FDF5E6; color: #002147; padding: 40px; }
                .container { max-width: 600px; background: white; margin: 0 auto; border-top: 8px solid #C5B358; padding: 50px; box-shadow: 0 20px 40px rgba(0,0,0,0.1); }
                .header { text-align: center; margin-bottom: 40px; }
                .logo { font-size: 24px; font-weight: 900; letter-spacing: 5px; color: #002147; }
                .content { line-height: 1.8; color: #334155; }
                .credential-box { background: #002147; color: white; padding: 30px; margin: 30px 0; border-left: 4px solid #C5B358; }
                .footer { font-size: 10px; color: #64748b; text-align: center; margin-top: 50px; text-transform: uppercase; letter-spacing: 2px; }
            </style>
        </head>
        <body>
            <div class='container'>
                <div class='header'>
                    <div class='logo'>SIWES ACADEMY</div>
                    <div style='font-size: 10px; color: #C5B358; margin-top: 5px; font-weight: 900; letter-spacing: 2px;'>INSTITUTIONAL FACULTY PORTAL</div>
                </div>
                <div class='content'>
                    <h2 style='font-family: serif; color: #002147;'>Welcome to the Academy, Prof. $name</h2>
                    <p>It is with great distinction that we welcome you to the academic faculty of SIWES Academy. Your account has been authorized for course management and result archival.</p>
                    <p>Please utilize the following secure credentials to access the faculty repository:</p>
                    
                    <div class='credential-box'>
                        <div style='font-size: 10px; color: #C5B358; margin-bottom: 10px;'>INSTITUTIONAL ACCESS KEY</div>
                        <div style='font-size: 18px; font-weight: bold;'>Email: $email</div>
                        <div style='font-size: 18px; font-weight: bold;'>Access Key: $password</div>
                    </div>

                    <p style='font-style: italic; font-size: 13px;'>Note: These credentials are confidential. Please ensure you maintain the integrity of the academic registry.</p>
                </div>
                <div class='footer'>
                    Official correspondence from the SIWES Academy Registry<br>
                    Est. 1924 | Professional Integrity | Academic Excellence
                </div>
            </div>
        </body>
        </html>
        ";
    }
    /**
     * Generate a prestigious student welcome email
     */
    public static function getStudentWelcome($name, $matricNo, $password)
    {
        return "
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: 'Playfair Display', serif; background-color: #FDF5E6; color: #002147; padding: 40px; }
                .container { max-width: 600px; background: white; margin: 0 auto; border-top: 8px solid #002147; padding: 50px; box-shadow: 0 20px 40px rgba(0,0,0,0.1); }
                .header { text-align: center; margin-bottom: 40px; }
                .logo { font-size: 24px; font-weight: 900; letter-spacing: 5px; color: #002147; }
                .content { line-height: 1.8; color: #334155; }
                .credential-box { background: #F8FAFC; border: 2px solid #002147; color: #002147; padding: 30px; margin: 30px 0; }
                .footer { font-size: 10px; color: #64748b; text-align: center; margin-top: 50px; text-transform: uppercase; letter-spacing: 2px; }
            </style>
        </head>
        <body>
            <div class='container'>
                <div class='header'>
                    <div class='logo'>SIWES ACADEMY</div>
                    <div style='font-size: 10px; color: #002147; margin-top: 5px; font-weight: 900; letter-spacing: 2px;'>STUDENT REGISTRY & ADMISSIONS</div>
                </div>
                <div class='content'>
                    <h2 style='font-family: serif; color: #002147;'>Congratulations, $name</h2>
                    <p>We are pleased to inform you that your enrollment at SIWES Academy has been successfully processed. You have been officially added to the institutional registry.</p>
                    <p>Your academic identity has been established with the following credentials:</p>
                    
                    <div class='credential-box'>
                        <div style='font-size: 10px; font-weight: 900; color: #64748b; margin-bottom: 10px;'>OFFICIAL IDENTIFICATION</div>
                        <div style='font-size: 18px; font-weight: bold;'>Matric No: $matricNo</div>
                        <div style='font-size: 18px; font-weight: bold;'>Access Key: $password</div>
                    </div>

                    <p style='font-size: 13px;'>You may now log in to the portal to manage your profile and view your academic performance.</p>
                </div>
                <div class='footer'>
                    SIWES Academy Admissions Office<br>
                    Excellence in Education | Character | Leadership
                </div>
            </div>
        </body>
        </html>
        ";
    }
}
