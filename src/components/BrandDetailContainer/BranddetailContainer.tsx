'use client'

import React from 'react'
import Link from 'next/link'
import {useGlobalContext} from '../../Context/GlobalContext'
import MobileSheet, { sheetLinkClass } from '../MobileSheet/MobileSheet'


export default function BranddetailContainer() {

  const { setOpenMenu } = useGlobalContext();

  const handleCloseMenu = () => setOpenMenu(false);

  return (
    <MobileSheet label="More pages">
      <Link href="/gallery" className={sheetLinkClass} onClick={handleCloseMenu}>Archive</Link>
      <Link href="/contact" className={sheetLinkClass} onClick={handleCloseMenu}>Contact</Link>
      <Link href="/about" className={sheetLinkClass} onClick={handleCloseMenu}>About</Link>
    </MobileSheet>
  )
}
