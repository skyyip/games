// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-6a4a563304f4.js');self.addEventListener('install',()=>self.skipWaiting());