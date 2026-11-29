// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-566ee87896a9.js');self.addEventListener('install',()=>self.skipWaiting());