// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-228e94f2c52e.js');self.addEventListener('install',()=>self.skipWaiting());