// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-c034209fcaad.js');self.addEventListener('install',()=>self.skipWaiting());