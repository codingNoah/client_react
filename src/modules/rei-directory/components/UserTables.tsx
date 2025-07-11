import { ExpertiseBadge } from '@/components/shared/ExpertiseBadge'
import { UserCard } from '@/components/shared/UserCard'
import { Button } from '@/components/ui/button'
import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious
} from '@/components/ui/pagination'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from '@/components/ui/table'
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'
import { Eye, Mail, MessageSquare, Phone, UserPlus } from 'lucide-react'
import { useState } from 'react'

type TUser = {
    name: string
    connection: string
    location: string
    expertise: string[]
    phone: string
    email: string
    showEmail?: boolean
    showPhone?: boolean
    profilePicture: string
    isFavorite?: boolean
}

const expertiseColors: { [key: string]: string } = {
    Acquisitions: 'bg-cyan-100 text-cyan-800',
    'Lead Manager': 'bg-cyan-100 text-cyan-800',
    'Private_Money_Partner': 'bg-red-100 text-red-800',
    Disposition: 'bg-purple-100 text-purple-800',
    'Disposition Assistant': 'bg-purple-100 text-purple-800',
    Lender: 'bg-yellow-100 text-yellow-800',
    'MLS_Agent': 'bg-blue-100 text-blue-800'
}

const users: TUser[] = [
    {
        name: 'Milica Antic',
        connection: '1st',
        location: 'Austin, TX',
        expertise: ['Acquisition', 'Lead_Manager'],
        phone: '(207) 555-0119',
        email: 'milica@gmail.com',
        profilePicture: 'https://i.pravatar.cc/150?u=a042581f4e29026704d',
        isFavorite: false
    },
    {
        name: 'James T.',
        connection: '2nd',
        location: 'Boston, MA',
        expertise: ['Private_Money_Partner'],
        phone: '(506) 555-0126',
        email: 'michaelt@icloud.com',
        profilePicture: 'https://i.pravatar.cc/150?u=a042581f4e29026705d',
        isFavorite: true
    },
    {
        name: 'Michael R.',
        connection: '2nd',
        location: 'Chicago, IL',
        expertise: ['Disposition', 'Disposition_Assistant'],
        phone: '(308) 555-0115',
        email: 'comierrich@yahoo.com',
        profilePicture: 'https://i.pravatar.cc/150?u=a042581f4e29026706d'
    },
    {
        name: 'Brandon L.',
        connection: '3rd',
        location: 'Denver, CO',
        expertise: ['Lender'],
        phone: '(252) 555-0100',
        email: 'michael@comcast.net',
        profilePicture: 'https://i.pravatar.cc/150?u=a042581f4e29026707d'
    },
    {
        name: 'Kevin M.',
        connection: '3rd',
        location: 'Phoenix, AZ',
        expertise: ['MLS_Agent'],
        phone: '(229) 555-0109',
        email: 'rbmetra@optonline.net',
        profilePicture: 'https://i.pravatar.cc/150?u=a042581f4e29026708d'
    },
    {
        name: 'Thomas J.',
        connection: '3rd',
        location: 'Los Angeles, CA',
        expertise: ['Disposition'],
        phone: '(270) 555-0107',
        email: 'paul@sbcglobal.net',
        profilePicture: 'https://i.pravatar.cc/150?u=a042581f4e29026709d'
    },
    {
        name: 'Daniel K.',
        connection: '2nd',
        location: 'Miami, FL',
        expertise: ['Private_Money_Partner'],
        phone: '(617) 555-0110',
        email: 'sam@sbcglobal.net',
        profilePicture: 'https://i.pravatar.cc/150?u=a042581f4e29026710d'
    },
    {
        name: 'Andrew P.',
        connection: '2nd',
        location: 'Nashville, TN',
        expertise: ['Lender'],
        phone: '(303) 555-0105',
        email: 'chlim@optonline.net',
        profilePicture: 'https://i.pravatar.cc/150?u=a042581f4e29026711d'
    },
    {
        name: 'Christopher D.',
        connection: '2nd',
        location: 'Seattle, WA',
        expertise: ['Disposition'],
        phone: '(564) 555-0102',
        email: 'torgfr@yahoo.com',
        profilePicture: 'https://i.pravatar.cc/150?u=a042581f4e29026712d'
    },
    {
        name: 'Jonathan H.',
        connection: '3rd',
        location: 'Phoenix, AZ',
        expertise: ['Acquisition'],
        phone: '(302) 555-0107',
        email: 'oechmk@gmail.com',
        profilePicture: 'https://i.pravatar.cc/150?u=a042581f4e29026713d',
        isFavorite: false
    }
]

const MobileUserCard = ({ user }: { user: TUser }) => {
    return (
        <div className='bg-card text-card-foreground border border-border rounded-lg p-4 shadow-sm flex flex-col gap-4 h-full'>
            <div className='flex items-start flex-wrap gap-2 justify-between'>
                <UserCard {...user} />
                <div className='flex flex-wrap gap-2'>
                    {user.expertise.map(exp => (
                        <ExpertiseBadge
                            expertise={exp}
                            key={exp}
                            className={cn(
                                'rounded-md px-2 py-1 text-xs font-semibold',
                                expertiseColors[exp] || 'bg-gray-100 text-gray-800'
                            )}
                        />
                    ))}
                </div>
            </div>

            

            <div className='flex flex-col gap-2 text-sm'>
                <div className='flex items-center gap-2 text-muted-foreground'>
                    <Phone className='w-4 h-4 flex-shrink-0' />
                    <span>{user.phone}</span>
                </div>
                <div className='flex items-center gap-2 text-muted-foreground'>
                    <Mail className='w-4 h-4 flex-shrink-0' />
                    <span>{user.email}</span>
                </div>
            </div>

            <div className='flex items-center gap-2 mt-auto pt-4 border-t flex-wrap border-border'>
                <Button variant='outline' className=' bg-transparent'>
                    <MessageSquare className='w-4 h-4 mr-2' />
                    Message
                </Button>
                <Button variant='outline' className='bg-transparent'>
                    <Eye className='w-4 h-4 mr-2' />
                    View
                </Button>
                <Button variant='outline' className='bg-transparent'>
                    <UserPlus className='w-4 h-4 mr-2' />
                    Add Connection
                </Button>
            </div>
        </div>
    )
}

const UserTables = () => {
    const [currentPage, setCurrentPage] = useState(1)
    const [usersPerPage, setUsersPerPage] = useState(10)

    const isMobile: boolean = useIsMobile()

    const indexOfLastUser = currentPage * usersPerPage
    const indexOfFirstUser = indexOfLastUser - usersPerPage
    const currentUsers = users.slice(indexOfFirstUser, indexOfLastUser)

    const pageCount = Math.ceil(users.length / usersPerPage)

    const handlePageChange = (page: number) => {
        setCurrentPage(page)
    }

    const handleUsersPerPageChange = (value: string) => {
        setUsersPerPage(Number(value))
        setCurrentPage(1)
    }

    const MobileUserCards = ({ users }: { users: TUser[] }) => {
        return (
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                {users.map(user => (
                    <MobileUserCard key={user.email} user={user} />
                ))}
            </div>
        )
    }

    const PaginationControls = () => (
        <div className='flex flex-col sm:flex-row items-center justify-between gap-4 p-4'>
            <div className='flex items-center gap-2 text-sm text-nowrap'>
                <span>Entries per page:</span>
                <Select value={String(usersPerPage)} onValueChange={handleUsersPerPageChange}>
                    <SelectTrigger className='w-[70px]'>
                        <SelectValue placeholder={usersPerPage} />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value='10'>10</SelectItem>
                        <SelectItem value='20'>20</SelectItem>
                        <SelectItem value='50'>50</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <Pagination className='w-fit mx-auto sm:mx-0'>
                <PaginationContent>
                    <PaginationItem>
                        <PaginationPrevious
                            href='#'
                            onClick={e => {
                                e.preventDefault()
                                handlePageChange(Math.max(1, currentPage - 1))
                            }}
                            className={currentPage === 1 ? 'pointer-events-none opacity-50' : undefined}
                        />
                    </PaginationItem>
                    {[...Array(pageCount).keys()].map(number => (
                        <PaginationItem key={number + 1}>
                            <PaginationLink
                                href='#'
                                onClick={e => {
                                    e.preventDefault()
                                    handlePageChange(number + 1)
                                }}
                                isActive={currentPage === number + 1}
                            >
                                {number + 1}
                            </PaginationLink>
                        </PaginationItem>
                    ))}
                    <PaginationItem>
                        <PaginationNext
                            href='#'
                            onClick={e => {
                                e.preventDefault()
                                handlePageChange(Math.min(pageCount, currentPage + 1))
                            }}
                            className={currentPage === pageCount ? 'pointer-events-none opacity-50' : undefined}
                        />
                    </PaginationItem>
                </PaginationContent>
            </Pagination>
        </div>
    )

    if (isMobile) {
        return (
            <div className='w-full'>
                <MobileUserCards users={currentUsers} />
                <PaginationControls />
            </div>
        )
    }

    return (
        <div className='w-full bg-card rounded-lg border-none'>
            <div className='overflow-hidden rounded-lg border'>
                <Table >
                    <TableHeader className='bg-popover'>
                        <TableRow>
                            <TableHead className='w-[300px]'>Name</TableHead>
                            <TableHead>Expertise</TableHead>
                            <TableHead>Phone Number</TableHead>
                            <TableHead>Email Address</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {currentUsers.map(user => (
                            <TableRow key={user.email} className='text-nowrap'>
                                <TableCell className='font-medium'>
                                    <UserCard {...user} />
                                </TableCell>
                                <TableCell>
                                    <div className='flex flex-wrap gap-2'>
                                        {user.expertise.map(exp => (
                                            <ExpertiseBadge
                                                expertise={exp}
                                                key={exp}
                                                className={cn(
                                                    'rounded-md px-2 py-1 text-xs font-semibold',
                                                    expertiseColors[exp] || 'bg-gray-100 text-gray-800'
                                                )}
                                            />
                                        ))}
                                    </div>
                                </TableCell>
                                <TableCell>{user.phone}</TableCell>
                                <TableCell>{user.email}</TableCell>
                                <TableCell>
                                    <div className='flex items-center gap-2'>
                                        <Button variant='ghost' size='icon'>
                                            <UserPlus className='h-5 w-5' />
                                        </Button>
                                        <Button variant='ghost' size='icon'>
                                            <MessageSquare className='h-5 w-5' />
                                        </Button>
                                        <Button variant='ghost' size='icon'>
                                            <Eye className='h-5 w-5' />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
            <PaginationControls />
        </div>
    )
}

export default UserTables
