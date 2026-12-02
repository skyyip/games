// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-22effb016de5.js');self.addEventListener('install',()=>self.skipWaiting());