// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-8f5ccd9fa655.js');self.addEventListener('install',()=>self.skipWaiting());