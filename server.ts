import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json());

  // 1. GitHub OAuth URL Endpoint
  app.get("/api/auth/github/url", (req, res) => {
    const clientId = process.env.GITHUB_CLIENT_ID;
    if (!clientId) {
      return res.status(500).json({ error: "GITHUB_CLIENT_ID is not configured on the server." });
    }

    // Construct the GitHub OAuth URL
    const params = new URLSearchParams({
      client_id: clientId,
      scope: "gist,user",
      allow_signup: "true"
    });

    const authUrl = `https://github.com/login/oauth/authorize?${params.toString()}`;
    res.json({ url: authUrl });
  });

  // 2. GitHub OAuth Callback Endpoint
  app.get(["/api/auth/github/callback", "/api/auth/github/callback/"], async (req, res) => {
    const code = req.query.code;
    if (!code) {
      return res.status(400).send("Authorization code is missing.");
    }

    const clientId = process.env.GITHUB_CLIENT_ID;
    const clientSecret = process.env.GITHUB_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      return res.status(500).send("GitHub client ID or secret is not configured on the server.");
    }

    try {
      // Exchange code for Access Token
      const tokenResponse = await fetch("https://github.com/login/oauth/access-token", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          code: code
        })
      });

      if (!tokenResponse.ok) {
        throw new Error(`Token exchange failed with status ${tokenResponse.status}`);
      }

      const tokenData: any = await tokenResponse.json();
      const accessToken = tokenData.access_token;

      if (!accessToken) {
        throw new Error(tokenData.error_description || "Could not retrieve access token from GitHub.");
      }

      // Fetch User profile
      const userResponse = await fetch("https://api.github.com/user", {
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "User-Agent": "Premio-Resto-Purchasing-Manager"
        }
      });

      let userData = { login: "GitHub User", avatar_url: "", html_url: "" };
      if (userResponse.ok) {
        userData = await userResponse.json();
      }

      // Return callback page that sends data back to parent window
      res.send(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>GitHub Authentication Successful</title>
            <style>
              body {
                background-color: #000000;
                color: #ffffff;
                font-family: monospace;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                height: 100vh;
                margin: 0;
                text-align: center;
              }
              .loader {
                border: 2px solid #333;
                border-top: 2px solid #FF3E00;
                border-radius: 50%;
                width: 30px;
                height: 30px;
                animation: spin 1s linear infinite;
                margin-bottom: 15px;
              }
              @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
              h3 { color: #FF3E00; letter-spacing: 1px; }
            </style>
          </head>
          <body>
            <div class="loader"></div>
            <h3>AUTHENTICATION SUCCESSFUL // เชื่อมต่อสำเร็จ</h3>
            <p>Closing this window and syncing your profile...</p>
            <script>
              const payload = {
                type: "GITHUB_AUTH_SUCCESS",
                token: ${JSON.stringify(accessToken)},
                user: ${JSON.stringify({
                  username: userData.login,
                  avatarUrl: userData.avatar_url,
                  profileUrl: userData.html_url
                })}
              };
              
              if (window.opener) {
                window.opener.postMessage(payload, "*");
                window.close();
              } else {
                // Fallback if not opened in popup
                localStorage.setItem("github_token", payload.token);
                localStorage.setItem("github_user", JSON.stringify(payload.user));
                window.location.href = "/";
              }
            </script>
          </body>
        </html>
      `);
    } catch (error: any) {
      console.error("GitHub Auth Error:", error);
      res.status(500).send(`Authentication error: ${error.message || error}`);
    }
  });

  // 3. Vite development vs production asset handling
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SERVER] Full-stack engine listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
