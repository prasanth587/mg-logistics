# MG Logistics Deployment Guide

## Pre-Deployment Checklist

### 1. Firebase Setup
- [ ] Upgrade to Firebase Blaze plan
- [ ] Create production Firebase project
- [ ] Configure authentication providers
- [ ] Set up Firestore database
- [ ] Enable Storage with proper quotas
- [ ] Deploy security rules
- [ ] Add your domain to authorized domains

### 2. Environment Configuration
- [ ] Create `.env.production` with production values
- [ ] Update Firebase config with production credentials
- [ ] Set up Google Maps API key (if using GPS features)
- [ ] Configure any third-party API keys

### 3. Build and Test
```bash
# Install dependencies
npm install

# Run production build
npm run build

# Test the production build locally
npm run preview

# Run tests (if you have any)
npm run test
```

### 4. Deploy to Hosting Platform

#### Option A: Firebase Hosting (Recommended)
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize hosting
firebase init hosting

# Deploy
firebase deploy
```

#### Option B: Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

#### Option C: Netlify
- Connect your GitHub repository
- Set build command: `npm run build`
- Set publish directory: `dist`
- Add environment variables in Netlify dashboard

### 5. Post-Deployment
- [ ] Test all user roles (superadmin, admin, supervisor)
- [ ] Verify Firebase Storage functionality
- [ ] Test trip management workflows
- [ ] Verify notifications are working
- [ ] Test on mobile devices
- [ ] Set up monitoring and analytics
- [ ] Configure backup procedures

### 6. Production Monitoring
- [ ] Set up Firebase Performance Monitoring
- [ ] Configure error reporting
- [ ] Set up uptime monitoring
- [ ] Monitor Firebase usage and costs

## Production URLs
- **Staging:** [Your staging URL]
- **Production:** [Your production URL]
- **Firebase Console:** [Your Firebase project console URL]

## Support Contacts
- **Technical Lead:** [Your email]
- **Firebase Admin:** [Admin email]
- **Domain Admin:** [Domain admin email]

## Rollback Procedure
1. Access hosting platform dashboard
2. Revert to previous deployment
3. Verify system functionality
4. Notify users if necessary

## Performance Optimization
- Enable gzip compression
- Set up CDN (Firebase Hosting includes this)
- Optimize images and assets
- Monitor Core Web Vitals
- Set up caching strategies

## Security Considerations
- HTTPS only (automatically enabled with Firebase Hosting)
- Regular security updates
- Monitor authentication logs
- Review user permissions quarterly
- Backup critical data regularly