import React from 'react';
import {
  ClerkProvider,
  useUser as useClerkUser,
  useAuth as useClerkAuth,
  useClerk,
  useSignIn as useClerkSignIn,
  useSignUp as useClerkSignUp,
} from '@clerk/clerk-react';

export interface ClerkState {
  clerkUser: any;
  isClerkLoaded: boolean;
  isClerkSignedIn: boolean;
  clerkGetToken: any;
  clerk: any;
  signInHook: any;
  signUpHook: any;
}

interface ClerkAuthBridgeProps {
  publishableKey: string;
  renderChildren: (clerkState: ClerkState) => React.ReactNode;
}

const ClerkHookAdapter: React.FC<{ renderChildren: (clerkState: ClerkState) => React.ReactNode }> = ({
  renderChildren,
}) => {
  const clerkUserData = useClerkUser();
  const clerkAuthData = useClerkAuth();
  const clerk = useClerk();
  const signInHook = useClerkSignIn();
  const signUpHook = useClerkSignUp();

  const clerkState: ClerkState = {
    clerkUser: clerkUserData.user,
    isClerkLoaded: clerkUserData.isLoaded && clerkAuthData.isLoaded,
    isClerkSignedIn: !!clerkAuthData.isSignedIn,
    clerkGetToken: clerkAuthData.getToken,
    clerk,
    signInHook,
    signUpHook,
  };

  return <>{renderChildren(clerkState)}</>;
};

export const ClerkAuthBridge: React.FC<ClerkAuthBridgeProps> = ({ publishableKey, renderChildren }) => {
  return (
    <ClerkProvider publishableKey={publishableKey} afterSignOutUrl="/">
      <ClerkHookAdapter renderChildren={renderChildren} />
    </ClerkProvider>
  );
};

export default ClerkAuthBridge;
