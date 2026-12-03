// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-79f7575bb5b4.js');self.addEventListener('install',()=>self.skipWaiting());