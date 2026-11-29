// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ee9b12629d2a.js');self.addEventListener('install',()=>self.skipWaiting());