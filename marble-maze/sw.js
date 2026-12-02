// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-8ffa3f81aee1.js');self.addEventListener('install',()=>self.skipWaiting());