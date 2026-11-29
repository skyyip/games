// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-a8b27383f625.js');self.addEventListener('install',()=>self.skipWaiting());