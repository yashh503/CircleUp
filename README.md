# WingBuddy - Event-Based Social Matching App

A complete mobile-first MVP for connecting people through events and meetups. Built with React Native, Expo, Node.js, and MongoDB.

## 🚀 Features

### Core Functionality
- **User Authentication**: JWT-based login/signup with email and phone verification stubs
- **User Profiles**: Complete profiles with interests, trust scores, and verification badges
- **Events & Meetups**: Browse, create, and join events with instant meetup support
- **Smart Matching**: AI-powered user matching based on interests, location, and trust scores
- **In-App Chat**: Real-time messaging for events and direct conversations
- **Trust & Safety**: Comprehensive feedback system with trust score updates

### User Experience
- **Mobile-First Design**: Optimized for mobile devices with beautiful UI/UX
- **Real-Time Updates**: Live event updates and chat notifications
- **Location-Based**: Find events and people in your city
- **Interest Matching**: Connect with people who share your passions
- **Trust Building**: Earn badges and build reputation through positive interactions

## 🛠️ Tech Stack

### Frontend
- **React Native** with Expo for cross-platform mobile development
- **TypeScript** for type safety and better development experience
- **NativeWind** (TailwindCSS) for styling and responsive design
- **Expo Router** for navigation and routing
- **React Context** for state management

### Backend
- **Node.js** with Express.js for RESTful API
- **MongoDB** with Mongoose ODM for database
- **JWT** for authentication and authorization
- **bcryptjs** for password hashing
- **Express Validator** for input validation
- **Helmet & CORS** for security

### Development Tools
- **ESLint** for code quality
- **TypeScript** for type checking
- **Hot Reload** for development efficiency

## 📱 App Screenshots

The app includes the following main screens:

1. **Authentication Flow**
   - Login screen with email/password
   - Signup screen with comprehensive profile creation
   - Interest selection and bio input

2. **Main App Tabs**
   - **Events Tab**: Browse and join events, create instant meetups
   - **Matches Tab**: Discover potential buddies based on interests
   - **Chat Tab**: In-app messaging and conversations
   - **Profile Tab**: User profile, badges, and settings

3. **Event Management**
   - Event creation with categories and location
   - Instant meetup creation for spontaneous connections
   - Event joining/leaving with participant management

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- Expo CLI
- iOS Simulator or Android Emulator

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/wingbuddy
   JWT_SECRET=your-super-secret-jwt-key-change-in-production
   JWT_EXPIRE=7d
   ```

4. **Start MongoDB**
   ```bash
   # Local MongoDB
   mongod
   
   # Or use MongoDB Atlas cloud service
   ```

5. **Seed the database (optional)**
   ```bash
   npm run seed
   ```

6. **Start the backend server**
   ```bash
   # Development mode with auto-reload
   npm run dev
   
   # Production mode
   npm start
   ```

The API will be available at `http://localhost:5000`

### Frontend Setup

1. **Navigate to app directory**
   ```bash
   cd app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the Expo development server**
   ```bash
   npm start
   ```

4. **Run on device/simulator**
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo Go app on your phone

## 📊 Sample Data

The seeder script creates sample data for testing:

- **5 sample users** with different interests and trust scores
- **5 sample events** including scheduled events and instant meetups
- **Test accounts** with credentials:
  - `alex@example.com` / `password123`
  - `sarah@example.com` / `password123`
  - `mike@example.com` / `password123`

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/verify-phone` - Phone verification (stub)
- `POST /api/auth/verify-id` - ID verification (stub)

### Users
- `GET /api/users/profile` - Get current user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/matches` - Get potential matches
- `GET /api/users/:id` - Get public user profile
- `GET /api/users/search` - Search users

### Events
- `GET /api/events` - List all events with filters
- `POST /api/events` - Create scheduled event
- `POST /api/events/instant` - Create instant meetup
- `GET /api/events/:id` - Get event details
- `POST /api/events/:id/join` - Join event
- `DELETE /api/events/:id/leave` - Leave event

### Chat
- `GET /api/chat` - Get user's chat conversations
- `POST /api/chat` - Create new chat
- `GET /api/chat/:id` - Get chat messages
- `POST /api/chat/:id/messages` - Send message

### Feedback
- `POST /api/feedback` - Submit user feedback
- `GET /api/feedback/received` - Get received feedback
- `GET /api/feedback/given` - Get given feedback

## 🎨 UI Components

The app uses a consistent design system with:

- **Color Palette**: Primary blues, secondary grays, success greens, warning yellows, danger reds
- **Typography**: Clear hierarchy with proper font weights and sizes
- **Spacing**: Consistent spacing using TailwindCSS scale
- **Shadows**: Subtle shadows for depth and modern feel
- **Icons**: Ionicons for consistent iconography
- **Cards**: Rounded corners with proper padding and margins

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds
- **Input Validation**: Comprehensive request validation
- **Rate Limiting**: API rate limiting to prevent abuse
- **CORS Protection**: Configurable cross-origin resource sharing
- **Helmet**: Security headers for Express apps

## 📱 Mobile Features

- **Responsive Design**: Optimized for all screen sizes
- **Touch-Friendly**: Proper touch targets and gestures
- **Offline Support**: Basic offline functionality (can be enhanced)
- **Push Notifications**: Ready for implementation
- **Deep Linking**: Expo Router for seamless navigation

## 🧪 Testing

Test the app using:

- **Expo Go App**: Test on physical devices
- **iOS Simulator**: Test iOS-specific features
- **Android Emulator**: Test Android-specific features
- **Postman/Insomnia**: Test backend API endpoints

## 🚀 Deployment

### Backend Deployment
- **Heroku**: Easy deployment with MongoDB Atlas
- **AWS**: EC2 with MongoDB on EC2 or Atlas
- **DigitalOcean**: Droplet with MongoDB
- **Railway**: Simple Node.js deployment

### Frontend Deployment
- **Expo Application Services**: Build and deploy to app stores
- **EAS Build**: Cloud builds for iOS and Android
- **App Store**: Submit to Apple App Store and Google Play Store

## 🔮 Future Enhancements

- **Real-Time Chat**: WebSocket integration for live messaging
- **Push Notifications**: Event reminders and chat notifications
- **File Upload**: Image and document sharing
- **Location Services**: GPS integration for nearby events
- **Payment Integration**: Premium features and event payments
- **Admin Panel**: Moderation and management tools
- **Analytics**: User behavior and event analytics
- **Social Features**: Friend connections and social graphs

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Check the API documentation in `/backend/README.md`
- Review the code comments
- Open an issue on GitHub

## 🙏 Acknowledgments

- **Expo Team** for the amazing development platform
- **TailwindCSS** for the utility-first CSS framework
- **React Native Community** for the excellent ecosystem
- **MongoDB** for the flexible database solution

---

**Built with ❤️ for connecting people through meaningful events and experiences.**
