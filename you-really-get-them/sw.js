// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-47dfc59c47f1.js');self.addEventListener('install',()=>self.skipWaiting());