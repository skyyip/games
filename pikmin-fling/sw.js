// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5a0a9238d1c7.js');self.addEventListener('install',()=>self.skipWaiting());