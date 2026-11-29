// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-0177b5cb542a.js');self.addEventListener('install',()=>self.skipWaiting());