import type { ChangeEvent, FC, FormEvent } from 'react'
import { useEffect, useRef, useState } from 'react'
import { Alert, Button, Form } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import type { Shareholder } from '../../entities/shareholder/model/types'
import { clearShareholderDraft } from '../../entities/shareholder/model/shareholdersSlice'
import {
  addShareholderDraft,
  getShareholderDraft,
  publishShareholder,
} from '../../entities/shareholder/model/shareholdersThunks'
import { selectShareholderDraft, selectRequestsLoading } from '../../entities/shareholder/model/selectors'
import { DEFAULT_IMAGE, DEFAULT_VIDEO, ROUTES } from '../../shared/config/routes'
import './AddPage.css'

interface ShareholderDraftForm {
  fullName: string
  shortDescription: string
  ownershipShare: string
  preferredShare: string
}

const initialForm: ShareholderDraftForm = {
  fullName: '',
  shortDescription: '',
  ownershipShare: '',
  preferredShare: '',
}

const getShareholderDraftForm = (shareholder: Shareholder): ShareholderDraftForm => ({
  fullName: shareholder.fullName,
  shortDescription: shareholder.shortDescription ?? '',
  ownershipShare: String(shareholder.ownershipShare),
  preferredShare: String(shareholder.preferredShare),
})

export const AddPage: FC = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const shareholderDraft = useAppSelector(selectShareholderDraft)
  const isLoading = useAppSelector(selectRequestsLoading)
  const [shareholderDraftForm, setShareholderDraftForm] =
    useState<ShareholderDraftForm>(initialForm)
  const [draftStage, setDraftStage] = useState<'create' | 'publish'>('create')
  const [draftLoadStatus, setDraftLoadStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  )
  const [draftLoadAttempt, setDraftLoadAttempt] = useState(0)
  const [shareholderImageFile, setShareholderImageFile] = useState<File | null>(null)
  const [shareholderVideoFile, setShareholderVideoFile] = useState<File | null>(null)
  const [shareholderImagePreview, setShareholderImagePreview] = useState<string | null>(null)
  const [shareholderVideoPreview, setShareholderVideoPreview] = useState<string | null>(null)
  const shareholderImagePreviewRef = useRef<string | null>(null)
  const shareholderVideoPreviewRef = useRef<string | null>(null)
  const [pageError, setPageError] = useState<string | null>(null)

  useEffect(() => {
    const request = dispatch(getShareholderDraft())

    void request.then((result) => {
      if (getShareholderDraft.fulfilled.match(result)) {
        if (result.payload) {
          setShareholderDraftForm(getShareholderDraftForm(result.payload))
          setDraftStage('publish')
        } else {
          setShareholderDraftForm(initialForm)
          setDraftStage('create')
        }
        setDraftLoadStatus('ready')
        return
      }

      setPageError(
        result.payload ?? result.error.message ?? 'Не удалось загрузить черновик',
      )
      setDraftLoadStatus('error')
    })

    return () => {
      request.abort()
      dispatch(clearShareholderDraft())
    }
  }, [dispatch, draftLoadAttempt])

  useEffect(
    () => () => {
      if (shareholderImagePreviewRef.current) {
        URL.revokeObjectURL(shareholderImagePreviewRef.current)
      }
      if (shareholderVideoPreviewRef.current) {
        URL.revokeObjectURL(shareholderVideoPreviewRef.current)
      }
    },
    [],
  )

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedShareholderImage = event.target.files?.[0] ?? null
    if (shareholderImagePreviewRef.current) {
      URL.revokeObjectURL(shareholderImagePreviewRef.current)
    }
    const shareholderImageObjectUrl = selectedShareholderImage
      ? URL.createObjectURL(selectedShareholderImage)
      : null
    shareholderImagePreviewRef.current = shareholderImageObjectUrl
    setShareholderImageFile(selectedShareholderImage)
    setShareholderImagePreview(shareholderImageObjectUrl)
  }

  const handleVideoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedShareholderVideo = event.target.files?.[0] ?? null
    if (shareholderVideoPreviewRef.current) {
      URL.revokeObjectURL(shareholderVideoPreviewRef.current)
    }
    const shareholderVideoObjectUrl = selectedShareholderVideo
      ? URL.createObjectURL(selectedShareholderVideo)
      : null
    shareholderVideoPreviewRef.current = shareholderVideoObjectUrl
    setShareholderVideoFile(selectedShareholderVideo)
    setShareholderVideoPreview(shareholderVideoObjectUrl)
  }

  const handleCreateDraft = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPageError(null)

    const fullName = shareholderDraftForm.fullName.trim()
    if (!fullName) {
      setPageError('Введите название / ФИО')
      return
    }

    const result = await dispatch(
      addShareholderDraft({
        fullName,
        ...(shareholderImageFile ? { image: shareholderImageFile } : {}),
        ...(shareholderVideoFile ? { video: shareholderVideoFile } : {}),
      }),
    )
    if (!addShareholderDraft.fulfilled.match(result)) {
      setPageError(
        result.payload ?? result.error.message ?? 'Не удалось сохранить черновик',
      )
      return
    }

    setShareholderDraftForm(getShareholderDraftForm(result.payload))
    setDraftStage('publish')
    setPageError(null)

    if (shareholderImagePreviewRef.current) {
      URL.revokeObjectURL(shareholderImagePreviewRef.current)
      shareholderImagePreviewRef.current = null
    }
    if (shareholderVideoPreviewRef.current) {
      URL.revokeObjectURL(shareholderVideoPreviewRef.current)
      shareholderVideoPreviewRef.current = null
    }
    setShareholderImageFile(null)
    setShareholderVideoFile(null)
    setShareholderImagePreview(null)
    setShareholderVideoPreview(null)
  }

  const handlePublishDraft = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPageError(null)

    if (!shareholderDraft) {
      setPageError('Черновик не найден. Обновите страницу и попробуйте снова.')
      return
    }

    const shortDescription = shareholderDraftForm.shortDescription.trim()
    if (!shortDescription) {
      setPageError('Введите краткое описание')
      return
    }
    if (
      shareholderDraftForm.ownershipShare === '' ||
      shareholderDraftForm.preferredShare === ''
    ) {
      setPageError('Заполните обе доли акций')
      return
    }

    const result = await dispatch(
      publishShareholder({
        id: shareholderDraft.id,
        body: {
          shortDescription,
          ownershipShare: Number(shareholderDraftForm.ownershipShare),
          preferredShare: Number(shareholderDraftForm.preferredShare),
        },
      }),
    )
    if (!publishShareholder.fulfilled.match(result)) {
      setPageError(
        result.payload ?? result.error.message ?? 'Не удалось опубликовать акционера',
      )
      return
    }

    navigate(ROUTES.TILES)
  }

  const isPublishStage = draftStage === 'publish'

  return (
    <div className="addPage">
      <h1 className="pageTitle">Черновик</h1>
      <div className="addCard">
        {pageError && (
          <Alert variant="danger" role="alert">
            {pageError}
          </Alert>
        )}

        {draftLoadStatus === 'error' ? (
          <Button
            className="addPublishButton"
            type="button"
            disabled={isLoading}
            onClick={() => {
              setPageError(null)
              setDraftLoadStatus('loading')
              setDraftLoadAttempt((attempt) => attempt + 1)
            }}
          >
            Повторить
          </Button>
        ) : draftLoadStatus === 'ready' ? (
          <Form onSubmit={isPublishStage ? handlePublishDraft : handleCreateDraft}>
            <Form.Group className="mb-3" controlId="shareholderFullName">
              <Form.Label>Название / ФИО</Form.Label>
              <Form.Control
                required
                value={shareholderDraftForm.fullName}
                disabled={isLoading}
                readOnly={isPublishStage}
                onChange={(event) =>
                  setShareholderDraftForm({
                    ...shareholderDraftForm,
                    fullName: event.target.value,
                  })
                }
              />
            </Form.Group>

            {isPublishStage ? (
              <>
                <Form.Group className="mb-3" controlId="shareholderDescription">
                  <Form.Label>Краткое описание</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    required
                    value={shareholderDraftForm.shortDescription}
                    disabled={isLoading}
                    onChange={(event) =>
                      setShareholderDraftForm({
                        ...shareholderDraftForm,
                        shortDescription: event.target.value,
                      })
                    }
                  />
                </Form.Group>

                <Form.Group className="mb-3" controlId="shareholderOwnershipShare">
                  <Form.Label>Доля владения акциями, %</Form.Label>
                  <Form.Control
                    type="number"
                    min="0"
                    step="any"
                    required
                    value={shareholderDraftForm.ownershipShare}
                    disabled={isLoading}
                    onChange={(event) =>
                      setShareholderDraftForm({
                        ...shareholderDraftForm,
                        ownershipShare: event.target.value,
                      })
                    }
                  />
                </Form.Group>

                <Form.Group className="mb-3" controlId="shareholderPreferredShare">
                  <Form.Label>Доля привилегированных акций, %</Form.Label>
                  <Form.Control
                    type="number"
                    min="0"
                    step="any"
                    required
                    value={shareholderDraftForm.preferredShare}
                    disabled={isLoading}
                    onChange={(event) =>
                      setShareholderDraftForm({
                        ...shareholderDraftForm,
                        preferredShare: event.target.value,
                      })
                    }
                  />
                </Form.Group>

                <Button
                  className="addPublishButton"
                  type="submit"
                  disabled={isLoading}
                >
                  Опубликовать
                </Button>
              </>
            ) : (
              <>
                <img
                  className="addImagePreview"
                  src={shareholderImagePreview || DEFAULT_IMAGE}
                  alt="Предпросмотр фото акционера"
                  onError={(event) => {
                    event.currentTarget.src = DEFAULT_IMAGE
                  }}
                />
                <Form.Group className="my-3" controlId="shareholderImage">
                  <Form.Label>Изображение</Form.Label>
                  <Form.Control
                    type="file"
                    accept="image/*"
                    disabled={isLoading}
                    onChange={handleImageChange}
                  />
                </Form.Group>

                <video
                  className="addVideoPreview"
                  src={shareholderVideoPreview || DEFAULT_VIDEO}
                  controls
                  playsInline
                />
                <Form.Group className="my-3" controlId="shareholderVideo">
                  <Form.Label>Видео</Form.Label>
                  <Form.Control
                    type="file"
                    accept="video/*"
                    disabled={isLoading}
                    onChange={handleVideoChange}
                  />
                </Form.Group>

                <Button
                  className="addPublishButton"
                  type="submit"
                  disabled={isLoading}
                >
                  Далее
                </Button>
              </>
            )}
          </Form>
        ) : null}
      </div>
    </div>
  )
}
