// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-8fc7694d10e3.js');self.addEventListener('install',()=>self.skipWaiting());