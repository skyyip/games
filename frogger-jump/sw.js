// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ccd42106bb0f.js');self.addEventListener('install',()=>self.skipWaiting());