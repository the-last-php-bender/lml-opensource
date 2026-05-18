<?php

namespace App\Controllers;

use Exception;

class AIController
{
    private $apiKey;
    private $apiUrl = 'https://api.groq.com/openai/v1/chat/completions';

    public function __construct()
    {
        // Using GROQ_API_KEY for the Groq LPU service
        $this->apiKey = $_ENV['GROQ_API_KEY'] ?? '';
    }

    /**
     * Handle chat request with Groq API (LPU)
     */
    public function chat($userPrompt, $context = [])
    {
        if (empty($this->apiKey)) {
            return [
                'status' => 'error',
                'message' => 'Groq API key (GROQ_API_KEY) is not configured in .env'
            ];
        }

        $userName = $context['name'] ?? 'Esteemed Member';
        $userEmail = $context['email'] ?? 'Institutional Email';
        $userRole = $context['role'] ?? 'Member';
        $studentId = $context['student_id'] ?? 'N/A';

        $systemPrompt = "You are the sophisticated and warm AI Academic Assistant for SIWES Academy. 
        Current User Context:
        - Name: $userName
        - Email: $userEmail
        - Role: $userRole
        - Student ID: $studentId
        
        Your Tone & Greeting:
        - Never call the user 'Authorized User'. Use their name ($userName) or call them 'Esteemed $userRole'.
        - Be warm, professional, and slightly prestigious.
        - Greet users naturally (e.g., 'Hello $userName, how may I assist you today?').
        
        Institutional Info:
        - Developed by the talented David Nwinyinya.
        - Features: Secure Enrollment, Registry Hub, Grade Management, and Automated Fee Payment.
        
        Your Role:
        - You ARE the face of the academy's digital intelligence.
        - Provide direct answers about their profile since you have the context.
        - If asked who built this, proudly mention David Nwinyinya.";

        $data = [
            "model" => "llama-3.3-70b-versatile",
            "messages" => [
                [
                    "role" => "system",
                    "content" => $systemPrompt
                ],
                [
                    "role" => "user",
                    "content" => $userPrompt
                ]
            ],
            "temperature" => 0.7
        ];

        $ch = curl_init($this->apiUrl);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false); // For local dev
        curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, false); // For local dev
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Content-Type: application/json',
            'Authorization: Bearer ' . $this->apiKey
        ]);

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($httpCode !== 200) {
            return [
                'status' => 'error',
                'message' => 'Groq Service error (HTTP ' . $httpCode . '): ' . $response
            ];
        }

        $result = json_decode($response, true);
        $aiMessage = $result['choices'][0]['message']['content'] ?? 'I am sorry, I could not generate a response.';

        return [
            'status' => 'success',
            'data' => [
                'message' => $aiMessage
            ]
        ];
    }
}
