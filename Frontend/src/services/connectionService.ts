
import { useEffect, useState, useRef } from 'react';

export enum ConnectionStatus {
  CONNECTED = 'connected',
  DISCONNECTED = 'disconnected',
  CHECKING = 'checking'
}

export enum ConnectionType {
  WIFI = 'wifi',
  CELLULAR = 'cellular',
  UNKNOWN = 'unknown',
  NONE = 'none'
}

export interface ConnectionInfo {
  status: ConnectionStatus;
  type: ConnectionType;
  isConnected: boolean;
  isExpensive: boolean;
}

type ConnectionListener = (info: ConnectionInfo) => void;

class ConnectionService {
  private listeners: Set<ConnectionListener> = new Set();
  private currentInfo: ConnectionInfo = {
    status: ConnectionStatus.CHECKING,
    type: ConnectionType.UNKNOWN,
    isConnected: false,
    isExpensive: false
  };
  
  subscribe(callback: ConnectionListener): () => void {
    this.listeners.add(callback);
    
    return () => {
      this.listeners.delete(callback);
    };
  }
  
  private notifyListeners(info: ConnectionInfo): void {
    this.currentInfo = info;
    this.listeners.forEach(listener => {
      try {
        listener(info);
      } catch (error) {
        console.error('[ConnectionService] Error en listener:', error);
      }
    });
  }
  
  getCurrentInfo(): ConnectionInfo {
    return { ...this.currentInfo };
  }
  
  isConnected(): boolean {
    return this.currentInfo.isConnected;
  }
  
  isExpensiveConnection(): boolean {
    return this.currentInfo.isExpensive;
  }
  
  getConnectionType(): ConnectionType {
    return this.currentInfo.type;
  }
  
  simulateConnection(type: ConnectionType, connected: boolean): void {
    const info: ConnectionInfo = {
      status: connected ? ConnectionStatus.CONNECTED : ConnectionStatus.DISCONNECTED,
      type,
      isConnected: connected,
      isExpensive: type === ConnectionType.CELLULAR
    };
    
    console.log('[ConnectionService] Simulando conexión:', info);
    this.notifyListeners(info);
  }
  
  initialize(): void {
    this.simulateConnection(ConnectionType.WIFI, true);
  }
}

export const connectionService = new ConnectionService();

export function useNetworkConnection(): ConnectionInfo & { isSlowConnection: boolean } {
  const [connectionInfo, setConnectionInfo] = useState<ConnectionInfo>(
    connectionService.getCurrentInfo()
  );
  
  useEffect(() => {
    const unsubscribe = connectionService.subscribe(setConnectionInfo);
    
    return unsubscribe;
  }, []);
  
  return {
    ...connectionInfo,
    // Considerar lento si es cellular o desconectado
    isSlowConnection: connectionInfo.type === ConnectionType.CELLULAR || 
                      connectionInfo.status === ConnectionStatus.DISCONNECTED
  };
}

export function useConnectionTypeChange(
  callback: (type: ConnectionType) => void
): void {
  useEffect(() => {
    const unsubscribe = connectionService.subscribe((info) => {
      callback(info.type);
    });
    
    return unsubscribe;
  }, [callback]);
}

export function useIsConnected(): boolean {
  const [isConnected, setIsConnected] = useState(connectionService.isConnected());
  
  useEffect(() => {
    const unsubscribe = connectionService.subscribe((info) => {
      setIsConnected(info.isConnected);
    });
    
    return unsubscribe;
  }, []);
  
  return isConnected;
}

export function getRecommendedSettings(connectionType: ConnectionType) {
  switch (connectionType) {
    case ConnectionType.WIFI:
      return {
        quality: 'high',
        imageResolution: 'full',
        autoRefresh: true,
        autoSync: true,
        cacheDuration: 5 * 60 * 1000
      };
    
    case ConnectionType.CELLULAR:
      return {
        quality: 'medium',
        imageResolution: 'compressed',
        autoRefresh: false,
        autoSync: false,
        cacheDuration: 15 * 60 * 1000
      };
    
    default:
      return {
        quality: 'low',
        imageResolution: 'minimal',
        autoRefresh: false,
        autoSync: false,
        cacheDuration: 30 * 60 * 1000
      };
  }
}

export default connectionService;
