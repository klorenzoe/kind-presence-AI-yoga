'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Amplify } from 'aws-amplify';
import {
  signIn,
  signUp,
  signOut,
  confirmSignUp,
  getCurrentUser,
  fetchAuthSession,
  resendSignUpCode,
  updateUserAttributes as amplifyUpdateUserAttributes,
} from 'aws-amplify/auth';
import awsConfig from '@/src/config/aws-config';

// Configure Amplify
Amplify.configure(awsConfig);

export interface AuthUser {
  userId: string;
  username: string;
  email?: string;
  nickname?: string;
  firstName?: string;
  lastName?: string;
}

interface UserAttributesUpdate {
  given_name?: string;
  family_name?: string;
  nickname?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (
    email: string,
    password: string,
    attributes?: { firstName: string; lastName: string; nickname: string }
  ) => Promise<{ isSignUpComplete: boolean; nextStep: string }>;
  confirmSignup: (email: string, code: string) => Promise<void>;
  logout: () => Promise<void>;
  resendCode: (email: string) => Promise<void>;
  getAccessToken: () => Promise<string | null>;
  updateUserAttributes: (attributes: UserAttributesUpdate) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkUser = useCallback(async () => {
    try {
      const currentUser = await getCurrentUser();
      const session = await fetchAuthSession();
      const email = session.tokens?.idToken?.payload?.email as string | undefined;
      const nickname = session.tokens?.idToken?.payload?.nickname as string | undefined;
      const firstName = session.tokens?.idToken?.payload?.given_name as string | undefined;
      const lastName = session.tokens?.idToken?.payload?.family_name as string | undefined;

      setUser({
        userId: currentUser.userId,
        username: currentUser.username,
        email,
        nickname,
        firstName,
        lastName,
      });
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkUser();
  }, [checkUser]);

  const login = async (email: string, password: string) => {
    const result = await signIn({ username: email, password });
    if (result.isSignedIn) {
      await checkUser();
    } else if (result.nextStep.signInStep === 'CONFIRM_SIGN_UP') {
      throw new Error('CONFIRM_SIGN_UP_REQUIRED');
    }
  };

  const signup = async (email: string, password: string, attributes?: { firstName: string; lastName: string; nickname: string }) => {
    const result = await signUp({
      username: email,
      password,
      options: {
        userAttributes: {
          email,
          given_name: attributes?.firstName || '',
          family_name: attributes?.lastName || '',
          nickname: attributes?.nickname || attributes?.firstName || '',
          gender: 'prefer_not_to_say',
          birthdate: '2000-01-01',
        },
      },
    });
    return {
      isSignUpComplete: result.isSignUpComplete,
      nextStep: result.nextStep.signUpStep,
    };
  };

  const confirmSignup = async (email: string, code: string) => {
    await confirmSignUp({ username: email, confirmationCode: code });
  };

  const logout = async () => {
    await signOut();
    setUser(null);
  };

  const resendCode = async (email: string) => {
    await resendSignUpCode({ username: email });
  };

  const getAccessToken = async (): Promise<string | null> => {
    try {
      const session = await fetchAuthSession();
      return session.tokens?.accessToken?.toString() ?? null;
    } catch {
      return null;
    }
  };

  const updateUserAttributes = async (attributes: UserAttributesUpdate): Promise<void> => {
    const userAttributes: Record<string, string> = {};

    if (attributes.given_name !== undefined) {
      userAttributes.given_name = attributes.given_name;
    }
    if (attributes.family_name !== undefined) {
      userAttributes.family_name = attributes.family_name;
    }
    if (attributes.nickname !== undefined) {
      userAttributes.nickname = attributes.nickname;
    }

    await amplifyUpdateUserAttributes({
      userAttributes,
    });
  };

  const refreshUser = async (): Promise<void> => {
    try {
      const currentUser = await getCurrentUser();
      // Force refresh the session to get updated tokens with new attributes
      const session = await fetchAuthSession({ forceRefresh: true });
      const email = session.tokens?.idToken?.payload?.email as string | undefined;
      const nickname = session.tokens?.idToken?.payload?.nickname as string | undefined;
      const firstName = session.tokens?.idToken?.payload?.given_name as string | undefined;
      const lastName = session.tokens?.idToken?.payload?.family_name as string | undefined;

      setUser({
        userId: currentUser.userId,
        username: currentUser.username,
        email,
        nickname,
        firstName,
        lastName,
      });
    } catch {
      // If refresh fails, try regular check
      await checkUser();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        signup,
        confirmSignup,
        logout,
        resendCode,
        getAccessToken,
        updateUserAttributes,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
