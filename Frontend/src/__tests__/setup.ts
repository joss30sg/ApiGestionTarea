
import React from 'react';
import { render as rtlRender, RenderResult } from '@testing-library/react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';

interface ApiMockImplementation {
  get?: jest.Mock;
  post?: jest.Mock;
  [key: string]: any;
}

interface NavigationMock {
  navigate?: jest.Mock;
  goBack?: jest.Mock;
  [key: string]: any;
}

export const setupTest = () => {
  jest.clearAllMocks();
  
  (useFocusEffect as jest.Mock).mockImplementation((callback) => {
    callback();
  });
};

export const renderWithNavigation = (
  component: React.ReactElement,
  {
    initialRouteParams = {},
    navigationMock = {},
  }: {
    initialRouteParams?: Record<string, any>;
    navigationMock?: NavigationMock;
  } = {}
): RenderResult => {
  (useRoute as jest.Mock).mockReturnValue({
    key: 'test-key',
    name: 'TestScreen',
    params: initialRouteParams,
  });

  const defaultNavigation = {
    navigate: jest.fn(),
    goBack: jest.fn(),
    push: jest.fn(),
    replace: jest.fn(),
    dispatch: jest.fn(),
    setOptions: jest.fn(),
    addListener: jest.fn(() => jest.fn()),
    isFocused: jest.fn(() => true),
  };

  (useNavigation as jest.Mock).mockReturnValue({
    ...defaultNavigation,
    ...navigationMock,
  });

  return rtlRender(component);
};

export const renderWithApi = (
  component: React.ReactElement,
  {
    apiMockImplementation = {},
  }: {
    apiMockImplementation?: ApiMockImplementation;
  } = {}
): RenderResult & { apiClient: any } => {
  const { apiClient } = require('../api/client');

  jest.clearAllMocks();

  if (apiMockImplementation.get) {
    apiClient.get.mockImplementation(apiMockImplementation.get);
  }
  if (apiMockImplementation.post) {
    apiClient.post.mockImplementation(apiMockImplementation.post);
  }

  const result = rtlRender(component) as any;
  result.apiClient = apiClient;

  return result;
};

export const renderWithMocks = (
  component: React.ReactElement,
  {
    initialRouteParams = {},
    navigationMock = {},
    apiMockImplementation = {},
  }: {
    initialRouteParams?: Record<string, any>;
    navigationMock?: NavigationMock;
    apiMockImplementation?: ApiMockImplementation;
  } = {}
): RenderResult & { apiClient: any; navigation: any } => {
  (useRoute as jest.Mock).mockReturnValue({
    key: 'test-key',
    name: 'TestScreen',
    params: initialRouteParams,
  });

  const defaultNavigation = {
    navigate: jest.fn(),
    goBack: jest.fn(),
    push: jest.fn(),
    replace: jest.fn(),
    dispatch: jest.fn(),
    setOptions: jest.fn(),
    addListener: jest.fn(() => jest.fn()),
    isFocused: jest.fn(() => true),
  };

  const mockNav = { ...defaultNavigation, ...navigationMock };
  (useNavigation as jest.Mock).mockReturnValue(mockNav);

  const { apiClient } = require('../api/client');
  jest.clearAllMocks();

  if (apiMockImplementation.get) {
    apiClient.get.mockImplementation(apiMockImplementation.get);
  }
  if (apiMockImplementation.post) {
    apiClient.post.mockImplementation(apiMockImplementation.post);
  }

  const result = rtlRender(component) as any;
  result.apiClient = apiClient;
  result.navigation = mockNav;

  return result;
};

export const waitForAsync = () => 
  new Promise(resolve => setTimeout(resolve, 100));
