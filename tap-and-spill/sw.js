// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-88117a1a9c32.js');self.addEventListener('install',()=>self.skipWaiting());