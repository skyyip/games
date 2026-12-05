// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5c608dc3dd49.js');self.addEventListener('install',()=>self.skipWaiting());