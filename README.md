# SafeHer Navigation - Safety-First Route Navigation System

A production-ready React web application designed specifically for women's safety, featuring intelligent route planning that prioritizes safety over speed and distance.

## 🚀 Key Features

### 🗺️ Smart Route Planning
- **OpenStreetMap Integration**: High-quality map tiles with global coverage
- **Multi-Route Analysis**: Fetches multiple alternative routes using OpenRouteService API
- **Safety-First Algorithm**: Custom scoring system that prioritizes safety over shortest path
- **Real-time Route Visualization**: Color-coded routes (Green=Safe, Red/Orange=Unsafe)

### 🛡️ Advanced Safety System
- **Unsafe Zone Management**: Admin-defined danger areas with risk levels (LOW/MEDIUM/HIGH)
- **Intelligent Route Scoring**: `score = (time × 0.3) + (distance × 0.2) + (safetyPenalty × 0.5)`
- **Safety Buffer Zones**: 50m buffer around unsafe areas for enhanced protection
- **Visual Safety Warnings**: Clear indicators for route safety status

### 🚨 Emergency Alert System
- **Automatic Monitoring**: Tracks navigation progress against expected time
- **Smart Triggering**: Activates when `elapsed_time > expected_time + 10min_buffer`
- **Multi-Channel Alerts**: Loud alarm sound + SMS notifications
- **GPS Location Sharing**: Sends precise coordinates to emergency contacts

### 👩💼 Admin Dashboard
- **Map-Based Zone Management**: Click-to-add unsafe zones
- **Risk Level Configuration**: Customizable danger levels and descriptions
- **Emergency Contact Management**: Centralized contact database
- **Real-time Updates**: Instant synchronization across all users

## 🛠️ Technology Stack

### Frontend
- **React 18**: Modern functional components with hooks
- **Leaflet + react-leaflet**: Interactive mapping library
- **Tailwind CSS**: Utility-first styling framework
- **React Router**: Client-side routing
- **Axios**: HTTP client for API communication

### Backend
- **Node.js + Express**: RESTful API server
- **CORS**: Cross-origin resource sharing
- **UUID**: Unique identifier generation
- **Twilio Integration**: SMS alert system

### External APIs
- **OpenRouteService**: Route calculation and geocoding
- **OpenStreetMap**: Map tile provider
- **Twilio**: SMS notification service

## 📦 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn package manager
- OpenRouteService API key (free at openrouteservice.org)
- Twilio account (for SMS alerts)

### 1. Clone Repository
```bash
git clone https://github.com/harishvardhan27/safeher2.git
cd safeher2
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create `.env` file in project root:
```env
# React App
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_ORS_API_KEY=your_openrouteservice_api_key

# Backend
PORT=5000
TWILIO_SID=your_twilio_sid
TWILIO_TOKEN=your_twilio_token
TWILIO_PHONE=your_twilio_phone_number
```

### 4. Start Development Servers
```bash
# Start both frontend and backend
npm run dev

# Or start separately:
npm run server  # Backend only
npm start       # Frontend only
```

### 5. Access Application
- **User Interface**: http://localhost:3000
- **Admin Panel**: http://localhost:3000/admin
- **API Server**: http://localhost:5000

## 🎯 Usage Guide

### For Regular Users

#### 1. **Set Destination**
- Use search bar to find locations
- OR click directly on the map
- Current location is automatically detected via GPS

#### 2. **Route Selection**
- System automatically fetches and analyzes all available routes
- **Green routes**: Completely safe paths
- **Red/Orange routes**: Pass through unsafe areas
- **Route info**: Distance, time, and safety status displayed

#### 3. **Start Navigation**
- Click "Start Navigation" to begin journey
- Emergency monitoring activates automatically
- Real-time progress tracking begins

#### 4. **Emergency System**
- Automatic alert if you're overdue (expected_time + 10min buffer)
- Loud alarm sound plays on device
- SMS sent to all emergency contacts with your location
- Manual emergency trigger available

### For Administrators

#### 1. **Switch to Admin Mode**
- Click "Switch to Admin" in header
- Access admin dashboard with map interface

#### 2. **Manage Unsafe Zones**
- **Add zones**: Click on map or enter coordinates
- **Set risk levels**: LOW, MEDIUM, or HIGH
- **Configure radius**: Define danger area size
- **Add descriptions**: Explain the safety concern

#### 3. **Emergency Contacts**
- Add emergency contact names and phone numbers
- Contacts receive SMS alerts during emergencies
- Centralized management for all users

#### 4. **Monitor Zones**
- View all existing unsafe zones on map
- Edit zone properties (location, radius, risk level)
- Delete outdated or incorrect zones

## 🔧 API Endpoints

### Unsafe Zones
- `GET /api/unsafe-zones` - Retrieve all zones
- `POST /api/unsafe-zones` - Create new zone
- `PUT /api/unsafe-zones/:id` - Update existing zone
- `DELETE /api/unsafe-zones/:id` - Remove zone

### Emergency Contacts
- `GET /api/emergency-contacts` - Get all contacts
- `POST /api/emergency-contacts` - Add new contact

### Route Tracking
- `POST /api/routes/start` - Begin route monitoring
- `POST /api/routes/:id/complete` - End route tracking

### Emergency Alerts
- `POST /api/emergency/trigger` - Send emergency SMS

## 🧮 Safety Algorithm Details

### Route Scoring Formula
```javascript
score = (time_minutes × 0.3) + (distance_km × 0.2) + (safety_penalty × 0.5)
```

### Safety Penalties
- **HIGH Risk Zone**: 10,000 points (extremely high penalty)
- **MEDIUM Risk Zone**: 5,000 points (moderate penalty)  
- **LOW Risk Zone**: 1,000 points (small penalty)
- **Safe Route**: 0 points (no penalty)

### Route Selection Logic
1. **Primary**: Select completely safe routes (no unsafe zone intersections)
2. **Fallback**: If no safe routes exist, choose least dangerous option
3. **Warning**: Display clear safety warnings for unsafe routes
4. **Buffer**: 50m safety buffer around all unsafe zones

## 🚨 Emergency System Workflow

### Monitoring Process
1. **Start**: User begins navigation
2. **Track**: System monitors elapsed time vs expected time
3. **Buffer**: 10-minute grace period after expected arrival
4. **Trigger**: Emergency alert if user is overdue
5. **Alert**: Loud alarm + SMS to emergency contacts
6. **Location**: GPS coordinates sent with alert message

### SMS Alert Format
```
EMERGENCY ALERT: User [ID] may be in danger. 
Last location: [latitude], [longitude]
Route: From [start] to [destination]
Time: [timestamp]
```

## 🔒 Security & Privacy

### Data Protection
- No personal data stored permanently
- GPS coordinates only used for active navigation
- Emergency contacts stored securely
- No tracking when navigation is inactive

### Safety Measures
- Client-side location processing
- Encrypted API communications
- Minimal data retention
- User-controlled emergency contacts

## 🚀 Production Deployment

### Environment Setup
1. **Database**: Replace in-memory storage with PostgreSQL/MongoDB
2. **Authentication**: Implement user authentication system
3. **HTTPS**: Enable SSL certificates for secure communication
4. **CDN**: Use content delivery network for map tiles
5. **Monitoring**: Add application performance monitoring

### Scaling Considerations
- **Load Balancing**: Multiple server instances
- **Caching**: Redis for route and zone data
- **Database Optimization**: Indexed queries for location data
- **API Rate Limiting**: Prevent abuse of routing services

## 🤝 Contributing

### Development Guidelines
1. **Safety First**: All features must prioritize user safety
2. **Performance**: Optimize for mobile devices and slow networks
3. **Accessibility**: Follow WCAG guidelines for inclusive design
4. **Testing**: Comprehensive testing for safety-critical features

### Code Standards
- ESLint configuration for consistent code style
- Comprehensive error handling
- Detailed logging for debugging
- Mobile-responsive design patterns

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For technical support or safety concerns:
- **Email**: support@safeher-navigation.com
- **Emergency**: Contact local authorities (911/112)
- **Issues**: GitHub Issues for bug reports

---

**⚠️ Important Safety Notice**: This application is designed to enhance personal safety but should not be the sole safety measure. Always inform trusted contacts of your travel plans and carry additional safety devices when possible.