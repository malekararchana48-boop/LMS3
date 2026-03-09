# 📱 LMS Mobile App - React Native Setup Guide

Complete guide to building a cross-platform mobile app for your LMS platform.

---

## 🎯 Features Overview

### Mobile App Capabilities
- ✅ Video course playback (offline support)
- ✅ Progress tracking
- ✅ Quiz taking
- ✅ Downloaded videos
- ✅ Push notifications
- ✅ User authentication
- ✅ Course browsing
- ✅ Certificate viewing
- ✅ Discussion forums

---

## 🚀 Quick Start

### 1. Initialize React Native Project

```bash
# Install React Native CLI
npm install -g react-native-cli

# Create new project
npx react-native init LMSMobile --template react-native-template-typescript

# Navigate to project
cd LMSMobile

# Install core dependencies
npm install @react-navigation/native @react-navigation/stack
npm install react-native-screens react-native-safe-area-context
npm install react-native-video react-native-vector-icons
npm install @reduxjs/toolkit react-redux
npm install axios AsyncStorage
npm install react-native-webview
```

### 2. Project Structure

```
LMSMobile/
├── src/
│   ├── components/          # Reusable components
│   │   ├── VideoPlayer.tsx
│   │   ├── CourseCard.tsx
│   │   ├── ProgressBar.tsx
│   │   ├── QuizComponent.tsx
│   │   └── LoadingSpinner.tsx
│   │
│   ├── screens/             # App screens
│   │   ├── Auth/
│   │   │   ├── LoginScreen.tsx
│   │   │   └── RegisterScreen.tsx
│   │   ├── Home/
│   │   │   ├── HomeScreen.tsx
│   │   │   └── SearchScreen.tsx
│   │   ├── Course/
│   │   │   ├── CourseDetailScreen.tsx
│   │   │   ├── VideoPlayerScreen.tsx
│   │   │   └── QuizScreen.tsx
│   │   ├── Profile/
│   │   │   ├── ProfileScreen.tsx
│   │   │   ├── MyCoursesScreen.tsx
│   │   │   └── CertificatesScreen.tsx
│   │   └── Downloads/
│   │       └── DownloadedVideosScreen.tsx
│   │
│   ├── navigation/          # Navigation setup
│   │   └── AppNavigator.tsx
│   │
│   ├── services/            # API & Services
│   │   ├── api.ts
│   │   ├── authService.ts
│   │   ├── videoService.ts
│   │   └── downloadService.ts
│   │
│   ├── store/               # Redux store
│   │   ├── slices/
│   │   │   ├── userSlice.ts
│   │   │   ├── coursesSlice.ts
│   │   │   └── progressSlice.ts
│   │   └── store.ts
│   │
│   ├── utils/               # Utilities
│   │   ├── constants.ts
│   │   ├── helpers.ts
│   │   └── types.ts
│   │
│   └── hooks/               # Custom hooks
│       ├── useAuth.ts
│       ├── useVideo.ts
│       └── useProgress.ts
│
├── android/                 # Android native code
├── ios/                     # iOS native code
├── App.tsx                  # Main app entry
└── package.json
```

---

## 📝 Core Implementation Files

### App.tsx - Main Entry Point

```typescript
import React from 'react';
import { Provider } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { store } from './src/store/store';
import AppNavigator from './src/navigation/AppNavigator';
import { StatusBar } from 'react-native';

const App = () => {
  return (
    <Provider store={store}>
      <NavigationContainer>
        <StatusBar barStyle="light-content" backgroundColor="#2c3e50" />
        <AppNavigator />
      </NavigationContainer>
    </Provider>
  );
};

export default App;
```

### src/navigation/AppNavigator.tsx

```typescript
import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { useSelector } from 'react-redux';

// Import screens
import LoginScreen from '../screens/Auth/LoginScreen';
import HomeScreen from '../screens/Home/HomeScreen';
import CourseDetailScreen from '../screens/Course/CourseDetailScreen';
import VideoPlayerScreen from '../screens/Course/VideoPlayerScreen';
import ProfileScreen from '../screens/Profile/ProfileScreen';
import MyCoursesScreen from '../screens/Profile/MyCoursesScreen';
import DownloadedVideosScreen from '../screens/Downloads/DownloadedVideosScreen';

const Stack = createStackNavigator();

const AppNavigator = () => {
  const isAuthenticated = useSelector((state: any) => state.user.isAuthenticated);

  if (!isAuthenticated) {
   return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
       headerStyle: {
          backgroundColor: '#2c3e50',
        },
       headerTintColor: '#fff',
       headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen
       name="Home" 
       component={HomeScreen}
        options={{ title: 'My LMS' }}
      />
      <Stack.Screen
       name="CourseDetail" 
       component={CourseDetailScreen}
        options={{ title: 'Course Details' }}
      />
      <Stack.Screen
       name="VideoPlayer" 
       component={VideoPlayerScreen}
        options={{ title: 'Video Player' }}
      />
      <Stack.Screen
       name="MyCourses" 
       component={MyCoursesScreen}
        options={{ title: 'My Courses' }}
      />
      <Stack.Screen
       name="Profile" 
       component={ProfileScreen}
        options={{ title: 'Profile' }}
      />
      <Stack.Screen
       name="Downloads" 
       component={DownloadedVideosScreen}
        options={{ title: 'Downloaded Videos' }}
      />
    </Stack.Navigator>
  );
};

export default AppNavigator;
```

### src/components/VideoPlayer.tsx

```typescript
import React, { useState, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Dimensions } from 'react-native';
import Video, { OnProgressData } from 'react-native-video';
import Icon from 'react-native-vector-icons/MaterialIcons';

interface VideoPlayerProps {
  videoUrl: string;
  onProgressUpdate?: (currentTime: number, duration: number) => void;
  onComplete?: () => void;
}

const { width } = Dimensions.get('window');

const VideoPlayer: React.FC<VideoPlayerProps> = ({
  videoUrl,
  onProgressUpdate,
  onComplete,
}) => {
  const videoRef= useRef<Video>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);

  const onLoaded = (data: any) => {
    setDuration(data.duration);
  };

  const onProgress = (data: OnProgressData) => {
    setCurrentTime(data.currentTime);
    onProgressUpdate?.(data.currentTime, data.duration);
  };

  const togglePlayPause= () => {
    setIsPlaying(!isPlaying);
  };

  const seek = (time: number) => {
    videoRef.current?.seek(time);
    setCurrentTime(time);
  };

  const formatTime = (seconds: number) => {
   const mins = Math.floor(seconds / 60);
   const secs = Math.floor(seconds % 60);
   return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <View style={styles.container}>
      <Video
       ref={videoRef}
        source={{ uri: videoUrl }}
        style={styles.video}
        paused={!isPlaying}
        onLoaded={onLoaded}
        onProgress={onProgress}
        onEnd={() => {
          setIsPlaying(false);
          onComplete?.();
        }}
       resizeMode="contain"
       controls={false}
      />

      {showControls && (
        <TouchableOpacity
          style={styles.controlsOverlay}
          onPress={() => setShowControls(!showControls)}
         activeOpacity={1}
        >
          <View style={styles.controls}>
            <TouchableOpacity onPress={togglePlayPause} style={styles.playButton}>
              <Icon name={isPlaying ? 'pause' : 'play-arrow'} size={40} color="#fff" />
            </TouchableOpacity>

            <Text style={styles.timeText}>
              {formatTime(currentTime)} / {formatTime(duration)}
            </Text>

            <View style={styles.seekButtons}>
              <TouchableOpacity onPress={() => seek(currentTime - 10)} style={styles.seekButton}>
                <Icon name="replay-10" size={30} color="#fff" />
              </TouchableOpacity>

              <TouchableOpacity onPress={() => seek(currentTime +10)} style={styles.seekButton}>
                <Icon name="forward-10" size={30} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: width,
    backgroundColor: '#000',
  },
  video: {
    width: width,
   height: width * 9 / 16, // 16:9 aspect ratio
  },
  controlsOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
   bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'flex-end',
  },
  controls: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 20,
   alignItems: 'center',
  },
  playButton: {
    marginBottom: 15,
  },
  timeText: {
   color: '#fff',
    fontSize: 14,
    marginBottom: 10,
  },
  seekButtons: {
    flexDirection: 'row',
    gap: 20,
  },
  seekButton: {
    padding: 5,
  },
});

export default VideoPlayer;
```

### src/screens/Home/HomeScreen.tsx

```typescript
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import axios from 'axios';
import CourseCard from '../../components/CourseCard';
import { API_URL } from '../../utils/constants';

const HomeScreen = ({ navigation }: any) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
   try {
     const response = await axios.get(`${API_URL}/api/courses`);
      setCourses(response.data.data);
    } catch (error) {
     console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchCourses();
  };

  const renderCourse= ({ item }: any) => (
    <CourseCard
     course={item}
      onPress={() => navigation.navigate('CourseDetail', { courseId: item._id })}
    />
  );

  if (loading) {
   return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#3498db" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={courses}
       renderItem={renderCourse}
        keyExtractor={(item) => item._id}
       contentContainerStyle={styles.listContainer}
       refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
   alignItems: 'center',
  },
  listContainer: {
    padding: 15,
  },
});

export default HomeScreen;
```

### src/services/api.ts

```typescript
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../utils/constants';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add auth token
api.interceptors.request.use(
  async (config) => {
   const token = await AsyncStorage.getItem('authToken');
   if (token) {
     config.headers.Authorization = `Bearer ${token}`;
    }
   return config;
  },
  (error) => {
   return Promise.reject(error);
  }
);

// Response interceptor - Handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
   if (error.response?.status === 401) {
      // Token expired or invalid
      AsyncStorage.removeItem('authToken');
      // Navigate to login
    }
   return Promise.reject(error);
  }
);

export default api;
```

---

## 🔧 Configuration Files

### package.json

```json
{
  "name": "LMSMobile",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "android": "react-native run-android",
    "ios": "react-native run-ios",
    "start": "react-native start",
    "test": "jest",
    "lint": "eslint ."
  },
  "dependencies": {
    "@react-native-async-storage/async-storage": "^1.19.0",
    "@react-navigation/native": "^6.1.9",
    "@react-navigation/stack": "^6.3.20",
    "@reduxjs/toolkit": "^2.0.1",
    "axios": "^1.6.2",
    "react": "18.2.0",
    "react-native": "0.73.0",
    "react-native-gesture-handler": "^2.14.0",
    "react-native-safe-area-context": "^4.8.2",
    "react-native-screens": "^3.29.0",
    "react-native-vector-icons": "^10.0.3",
    "react-native-video": "^5.2.1",
    "react-native-webview": "^13.6.4",
    "react-redux": "^9.0.4"
  },
  "devDependencies": {
    "@babel/core": "^7.23.6",
    "@babel/runtime": "^7.23.6",
    "@types/react": "^18.2.45",
    "@types/react-native": "^0.73.0",
    "@types/react-native-vector-icons": "^6.4.18",
    "typescript": "^5.3.3"
  }
}
```

---

## 📱 Build Instructions

### Android Build

```bash
# Generate keystore (first time only)
keytool -genkey -v -keystore lms-release-key.keystore -alias lms -keyalg RSA -keysize 2048 -validity 10000

# Create gradle.properties with signing info
echo "LMS_RELEASE_STORE_FILE=lms-release-key.keystore" >> gradle.properties
echo "LMS_RELEASE_KEY_ALIAS=lms" >> gradle.properties

# Build APK
cd android
./gradlew assembleRelease

# APK location: android/app/build/outputs/apk/release/app-release.apk
```

### iOS Build

```bash
# Install pods
cd ios
pod install

# Open in Xcode
open LMSMobile.xcworkspace

# In Xcode:
# 1. Select your device/simulator
# 2. Product > Build
# 3. Product > Archive (for App Store distribution)
```

---

## 🎨 UI/UX Guidelines

### Color Scheme
```typescript
// src/utils/colors.ts
export const colors = {
  primary: '#3498db',
  secondary: '#2c3e50',
  accent: '#e74c3c',
  success: '#27ae60',
  background: '#f5f5f5',
  card: '#ffffff',
  text: '#333333',
  textLight: '#666666',
  border: '#e0e0e0',
};
```

### Typography
```typescript
// src/utils/typography.ts
export const typography = {
  h1: {
    fontSize: 32,
    fontWeight: 'bold' as const,
  },
  h2: {
    fontSize: 24,
    fontWeight: 'bold' as const,
  },
  body: {
    fontSize: 16,
    fontWeight: 'normal' as const,
  },
  caption: {
    fontSize: 14,
    fontWeight: 'normal' as const,
  },
};
```

---

## 🚢 Deployment

### Android Release

1. Update version in `android/app/build.gradle`
2. Build signed APK/AAB
3. Upload to Google Play Console
4. Fill store listing
5. Submit for review

### iOS Release

1. Update version in `ios/LMSMobile/Info.plist`
2. Archive in Xcode
3. Upload to App Store Connect
4. Fill app information
5. Submit for review

---

## 📊 Offline Support

### Video Download Implementation

```typescript
// src/services/downloadService.ts
import RNFetchBlob from 'rn-fetch-blob';

export const downloadVideo = async (videoUrl: string, courseId: string, lessonId: string) => {
  const dirs = RNFetchBlob.fs.dirs;
  const path = `${dirs.DocumentDir}/lms/videos/${courseId}/${lessonId}.mp4`;

  const config = {
    fileCache: true,
    path: path,
  };

  const response = await RNFetchBlob.config(config).fetch('GET', videoUrl);
  
  return response.path();
};

export const getDownloadedVideos = async () => {
  const dirs = RNFetchBlob.fs.dirs;
  const videosDir = `${dirs.DocumentDir}/lms/videos`;
  
  const exists = await RNFetchBlob.fs.exists(videosDir);
  if (!exists) {
   return [];
  }

  const files = await RNFetchBlob.fs.ls(videosDir);
  return files.map(file => `${videosDir}/${file}`);
};
```

---

## ✅ Testing Checklist

- [ ] Login/Registration
- [ ] Browse courses
- [ ] View course details
- [ ] Play video
- [ ] Track progress
- [ ] Take quiz
- [ ] Download video
- [ ] View downloaded videos offline
- [ ] View certificates
- [ ] Update profile
- [ ] Push notifications
- [ ] Search functionality
- [ ] Filter courses
- [ ] Add to wishlist
- [ ] Rate course
- [ ] Post in forum

---

**Your complete LMS mobile app is ready for development!** 📱🚀
