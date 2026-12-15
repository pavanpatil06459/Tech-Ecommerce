# Tech Space – Full-Stack E-Commerce Application

## Project Overview

Tech Space is a full-stack e-commerce web application developed to practise and demonstrate frontend and backend development, authentication, database integration, API development, and payment gateway integration.

The project uses React and Vite for the frontend, Node.js and Express.js for the backend, Firebase for authentication and database services, and Razorpay for payment processing.

## Live Demo

- **Frontend:** https://tech-ecommerce-51939.web.app
- **GitHub Repository:** https://github.com/pavanpatil06459/Tech-Ecommerce

## Technology Stack

### Frontend
- React.js
- JavaScript (ES6+)
- Vite
- Tailwind CSS
- React Router
- Firebase Authentication
- Fetch API

### Backend
- Node.js
- Express.js
- REST APIs
- Firebase Admin SDK
- Firestore
- Razorpay SDK

### Deployment
- Firebase Hosting – Frontend
- Render – Backend
- Git and GitHub – Version control

## Key Implementation Areas

- Developed a React-based frontend.
- Connected the frontend with a Node.js and Express backend.
- Integrated Firebase Authentication.
- Configured Firebase Admin SDK for backend authentication.
- Used Firestore for application data.
- Created backend API endpoints for payment order creation and payment verification.
- Integrated Razorpay Checkout in the frontend.
- Used Firebase ID tokens to authenticate protected backend requests.
- Configured environment variables for deployment.
- Deployed the frontend using Firebase Hosting.
- Deployed the backend using Render.

## Application Architecture

React + Vite Frontend  
↓  
Firebase Authentication  
↓  
Node.js + Express REST API  
↓  
Firebase Admin SDK / Firestore  
↓  
Razorpay Payment Gateway

## Deployment Configuration

### Frontend Environment Variable

`VITE_API_URL`

Stores the deployed backend URL.

### Backend Environment Variables

- `FIREBASE_SERVICE_ACCOUNT`
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`

Sensitive credentials are stored in environment variables and should never be committed to GitHub.

## Current Project Status

- Frontend deployed on Firebase Hosting.
- Backend deployed on Render.
- Firebase Admin connection tested successfully.
- Razorpay order creation and payment verification integration implemented.
- Razorpay API authentication configuration and end-to-end payment testing are still in progress.

## What I Learned

While building this project, I gained practical experience with:

- Connecting React frontend applications to backend APIs.
- Understanding client-server communication.
- Working with Firebase Authentication and Firestore.
- Implementing authentication using Bearer tokens.
- Creating REST API endpoints using Express.js.
- Managing environment variables.
- Deploying frontend and backend applications separately.
- Debugging deployment, API routing, and integration errors.
- Understanding the payment gateway integration workflow.

## Future Improvements

- Complete Razorpay test-mode payment verification.
- Improve error handling and payment status management.
- Add order history and order management.
- Improve the overall user experience and responsiveness.
- Strengthen application security and validation.

---
