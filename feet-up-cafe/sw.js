// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-14bd665c35f1.js');self.addEventListener('install',()=>self.skipWaiting());