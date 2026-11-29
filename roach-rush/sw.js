// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-610446545225.js');self.addEventListener('install',()=>self.skipWaiting());